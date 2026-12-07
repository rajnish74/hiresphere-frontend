import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  interviewRoomService,
  type RoomTicketDTO,
} from "@/services/interviewRoomService";
import { getErrorMessage } from "@/lib/errors";

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

export function useWebRtcRoom(interviewId: number) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const sseRef = useRef<EventSource | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);

  const [room, setRoom] = useState<RoomTicketDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [roomEnded, setRoomEnded] = useState(false);
  const [peerOnline, setPeerOnline] = useState(false);
  const [connectionState, setConnectionState] = useState<string>("connecting");
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharingScreen, setSharingScreen] = useState(false);
  const [sharedCode, setSharedCode] = useState(
    "// Collaborative Interview Scratchpad\n// Both Recruiter & Candidate can edit live here.\n\n",
  );

  const cleanup = useCallback(() => {
    sseRef.current?.close();
    sseRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
  }, []);

  useEffect(() => {
    if (!interviewId || Number.isNaN(interviewId)) return;
    let cancelled = false;

    const createPeer = (ticketInfo: RoomTicketDTO) => {
      pcRef.current?.close();
      pendingIceRef.current = [];

      const pc = new RTCPeerConnection(RTC_CONFIG);
      pcRef.current = pc;

      localStreamRef.current?.getTracks().forEach((track) => {
        if (localStreamRef.current) pc.addTrack(track, localStreamRef.current);
      });

      pc.ontrack = (e) => {
        if (remoteVideoRef.current && e.streams[0]) {
          remoteVideoRef.current.srcObject = e.streams[0];
        }
      };

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          interviewRoomService
            .sendSignal(interviewId, "ice", JSON.stringify(e.candidate))
            .catch(() => {});
        }
      };

      pc.onconnectionstatechange = () => {
        setConnectionState(pc.connectionState);
      };

      return { pc, isInitiator: ticketInfo.initiator };
    };

    const init = async () => {
      try {
        const ticketInfo = await interviewRoomService.issueTicket(interviewId);
        if (cancelled) return;
        setRoom(ticketInfo);

        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          localStreamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        } catch {
          toast.warning("Camera/mic unavailable — joining in audio/code mode.");
          setCamOn(false);
          setMicOn(false);
        }

        const es = new EventSource(
          interviewRoomService.eventsUrl(interviewId, ticketInfo.ticket),
        );
        sseRef.current = es;

        es.addEventListener("peer_joined", async () => {
          setPeerOnline(true);
          const { pc, isInitiator } = createPeer(ticketInfo);
          if (isInitiator) {
            try {
              const offer = await pc.createOffer();
              await pc.setLocalDescription(offer);
              await interviewRoomService.sendSignal(
                interviewId,
                "offer",
                JSON.stringify(offer),
              );
            } catch {
              // ignore transient negotiation errors
            }
          }
        });

        es.addEventListener("offer", async (ev) => {
          setPeerOnline(true);
          const { pc } = createPeer(ticketInfo);
          try {
            const offer = JSON.parse(
              (ev as MessageEvent).data,
            ) as RTCSessionDescriptionInit;
            await pc.setRemoteDescription(new RTCSessionDescription(offer));
            for (const c of pendingIceRef.current) {
              await pc.addIceCandidate(new RTCIceCandidate(c));
            }
            pendingIceRef.current = [];
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            await interviewRoomService.sendSignal(
              interviewId,
              "answer",
              JSON.stringify(answer),
            );
          } catch {
            // ignore
          }
        });

        es.addEventListener("answer", async (ev) => {
          const pc = pcRef.current;
          if (!pc) return;
          try {
            const answer = JSON.parse(
              (ev as MessageEvent).data,
            ) as RTCSessionDescriptionInit;
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
            for (const c of pendingIceRef.current) {
              await pc.addIceCandidate(new RTCIceCandidate(c));
            }
            pendingIceRef.current = [];
          } catch {
            // ignore
          }
        });

        es.addEventListener("ice", async (ev) => {
          const pc = pcRef.current;
          try {
            const candidate = JSON.parse(
              (ev as MessageEvent).data,
            ) as RTCIceCandidateInit;
            if (pc && pc.remoteDescription) {
              await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } else {
              pendingIceRef.current.push(candidate);
            }
          } catch {
            // ignore
          }
        });

        es.addEventListener("code", (ev) => {
          setSharedCode((ev as MessageEvent).data);
        });

        es.addEventListener("peer_left", () => {
          setPeerOnline(false);
          setConnectionState("waiting");
          if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
          toast.info("The other participant left the interview room.");
        });

        es.addEventListener("room_ended", () => {
          setRoomEnded(true);
          setPeerOnline(false);
          cleanup();
          toast.success("Interview session has been marked as completed.");
        });
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, "Could not join interview room."));
        }
      }
    };

    init();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [interviewId, cleanup]);

  const toggleMic = () => {
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !micOn;
    });
    setMicOn((v) => !v);
  };

  const toggleCam = () => {
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = !camOn;
    });
    setCamOn((v) => !v);
  };

  const restoreCameraAfterScreenShare = useCallback(async () => {
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    const pc = pcRef.current;
    const camTrack = localStreamRef.current?.getVideoTracks()[0];
    if (pc && camTrack) {
      const sender = pc.getSenders().find((s) => s.track?.kind === "video");
      await sender?.replaceTrack(camTrack);
    }
    if (localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
    setSharingScreen(false);
  }, []);

  const toggleScreenShare = async () => {
    const pc = pcRef.current;
    if (sharingScreen) {
      await restoreCameraAfterScreenShare();
      return;
    }

    try {
      const display = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      screenStreamRef.current = display;
      const screenTrack = display.getVideoTracks()[0];
      if (pc && screenTrack) {
        const sender = pc.getSenders().find((s) => s.track?.kind === "video");
        await sender?.replaceTrack(screenTrack);
      }
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = display;
      }
      screenTrack.onended = () => {
        restoreCameraAfterScreenShare();
      };
      setSharingScreen(true);
    } catch {
      // User cancelled screen picker
    }
  };

  const updateSharedCode = (next: string) => {
    setSharedCode(next);
    interviewRoomService.sendSignal(interviewId, "code", next).catch(() => {});
  };

  return {
    room,
    error,
    roomEnded,
    peerOnline,
    connectionState,
    localVideoRef,
    remoteVideoRef,
    micOn,
    camOn,
    sharingScreen,
    sharedCode,
    toggleMic,
    toggleCam,
    toggleScreenShare,
    updateSharedCode,
    cleanup,
  };
}

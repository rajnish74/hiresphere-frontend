import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  Code2,
  PhoneOff,
  Users,
  AlertCircle,
  CheckCircle2,
  Copy,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { interviewScheduleService } from "@/services/interviewScheduleService";
import { getErrorMessage } from "@/lib/errors";
import { useWebRtcRoom } from "./hooks/useWebRtcRoom";
import { LiveCodePad } from "./components/LiveCodePad";

export const InterviewRoomPage: React.FC = () => {
  const { interviewId } = useParams<{ interviewId: string }>();
  const navigate = useNavigate();
  const [showCodePad, setShowCodePad] = useState(true);
  const [ending, setEnding] = useState(false);

  const id = Number(interviewId);
  const {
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
  } = useWebRtcRoom(id);

  const exitTabOrNavigate = () => {
    const fallback =
      room?.myRole === "RECRUITER" ? "/recruiter/interviews" : "/applications";
    if (window.opener) {
      window.close();
      return;
    }
    navigate(fallback);
  };

  const handleLeave = () => {
    cleanup();
    exitTabOrNavigate();
  };

  const handleEndAndComplete = async () => {
    setEnding(true);
    try {
      await interviewScheduleService.completeByRecruiter(id);
      cleanup();
      toast.success("Interview marked as completed!");
      exitTabOrNavigate();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not complete interview."));
      setEnding(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Meeting link copied to clipboard");
    } catch {
      toast.error("Could not copy meeting link");
    }
  };

  if (roomEnded) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-slate-800 p-6 text-center space-y-4">
          <CheckCircle2 className="w-9 h-9 mx-auto text-emerald-400" />
          <h2 className="text-base font-bold text-white">
            Interview Completed
          </h2>
          <p className="text-xs text-slate-400">
            This interview session has been ended and marked as completed. You
            can safely close this tab.
          </p>
          <Button
            size="sm"
            onClick={exitTabOrNavigate}
            className="cursor-pointer"
          >
            Close / Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-slate-800 p-6 text-center space-y-4">
          <AlertCircle className="w-8 h-8 mx-auto text-rose-400" />
          <h2 className="text-sm font-bold text-white">
            Unable to join Interview Room
          </h2>
          <p className="text-xs text-slate-400">{error}</p>
          <Button
            size="sm"
            onClick={exitTabOrNavigate}
            className="cursor-pointer"
          >
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-slate-950 text-white flex flex-col">
      {/* Top Bar */}
      <header className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-sm font-bold text-white">
            {room
              ? `${room.roundTitle} · ${room.jobTitle}`
              : "Connecting to HireSphere Room..."}
          </h1>
          <p className="text-[11px] text-slate-400">
            {room
              ? `Signed in as ${room.myRole} · Candidate: ${room.candidateName}`
              : "Setting up encrypted WebRTC peer connection"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1 text-[11px] font-semibold text-slate-200 cursor-pointer transition-colors"
          >
            <Copy className="w-3 h-3" />
            Copy Room Link
          </button>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
              peerOnline
                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            {peerOnline
              ? `Participant connected (${connectionState})`
              : "Waiting for other participant..."}
          </span>
        </div>
      </header>

      {/* Main Split Area */}
      <main className="flex-1 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        <div
          className={`relative h-full min-h-0 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center ${
            showCodePad ? "lg:col-span-7" : "lg:col-span-12"
          }`}
        >
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className={`w-full h-full object-cover ${peerOnline ? "block" : "hidden"}`}
          />
          {!peerOnline && (
            <div className="text-center space-y-2 px-6">
              <div className="w-14 h-14 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                <Users className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-200">
                Waiting for the other participant to join...
              </p>
              <p className="text-xs text-slate-400">
                Video and audio will connect automatically peer-to-peer.
              </p>
            </div>
          )}

          <div className="absolute bottom-4 right-4 w-44 aspect-video rounded-xl overflow-hidden border-2 border-slate-700 bg-slate-950 shadow-xl">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-1.5 left-2 rounded bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200">
              You {sharingScreen ? "(Screen)" : ""}
            </span>
          </div>
        </div>

        {showCodePad && (
          <div className="lg:col-span-5 h-full min-h-0">
            <LiveCodePad code={sharedCode} onChange={updateSharedCode} />
          </div>
        )}
      </main>

      {/* Bottom Controls */}
      <footer className="px-5 py-4 border-t border-slate-800 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={toggleMic}
          className={`h-11 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
            micOn
              ? "bg-slate-800 hover:bg-slate-700 text-white"
              : "bg-rose-600 hover:bg-rose-700 text-white"
          }`}
        >
          {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          {micOn ? "Mute" : "Unmute"}
        </button>

        <button
          type="button"
          onClick={toggleCam}
          className={`h-11 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
            camOn
              ? "bg-slate-800 hover:bg-slate-700 text-white"
              : "bg-rose-600 hover:bg-rose-700 text-white"
          }`}
        >
          {camOn ? (
            <Video className="w-4 h-4" />
          ) : (
            <VideoOff className="w-4 h-4" />
          )}
          {camOn ? "Camera Off" : "Camera On"}
        </button>

        <button
          type="button"
          onClick={toggleScreenShare}
          className={`h-11 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
            sharingScreen
              ? "bg-primary-600 text-white"
              : "bg-slate-800 hover:bg-slate-700 text-white"
          }`}
        >
          <MonitorUp className="w-4 h-4" />
          {sharingScreen ? "Stop Share" : "Share Screen"}
        </button>

        <button
          type="button"
          onClick={() => setShowCodePad((v) => !v)}
          className={`h-11 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
            showCodePad
              ? "bg-primary-600 text-white"
              : "bg-slate-800 hover:bg-slate-700 text-white"
          }`}
        >
          <Code2 className="w-4 h-4" />
          Code Pad
        </button>

        {room?.myRole === "RECRUITER" && (
          <button
            type="button"
            disabled={ending}
            onClick={handleEndAndComplete}
            className="h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer"
          >
            {ending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            {ending ? "Completing..." : "End & Mark Completed"}
          </button>
        )}

        <button
          type="button"
          onClick={handleLeave}
          className="h-11 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer"
        >
          <PhoneOff className="w-4 h-4" />
          Leave Room
        </button>
      </footer>
    </div>
  );
};

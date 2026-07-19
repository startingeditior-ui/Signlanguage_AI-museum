import { useRef, useEffect, useCallback } from "react";

interface CameraProps {
  onFrame: (video: HTMLVideoElement) => void;
  isActive: boolean;
}

export function Camera({ onFrame, isActive }: CameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number>(0);

  const processFrame = useCallback(() => {
    if (videoRef.current && isActive) {
      onFrame(videoRef.current);
      rafRef.current = requestAnimationFrame(processFrame);
    }
  }, [onFrame, isActive]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    navigator.mediaDevices
      .getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      })
      .then((stream) => {
        video.srcObject = stream;
        video.play();
      })
      .catch((err) => {
        console.error("Camera access denied:", err);
      });

    return () => {
      const stream = video.srcObject as MediaStream;
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (isActive) {
      rafRef.current = requestAnimationFrame(processFrame);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isActive, processFrame]);

  return (
    <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-plum/5">
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        autoPlay
        playsInline
        muted
        style={{ transform: "scaleX(-1)" }}
      />
      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-ivory/80">
          <p className="text-plum/50 text-lg font-medium">Camera inactive</p>
        </div>
      )}
    </div>
  );
}

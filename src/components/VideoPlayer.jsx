import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Settings,
  Maximize,
  Upload,
  List,
  Film,
  Globe,
  FolderOpen,
} from 'lucide-react';

function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Middle panel: Video player with local/online support.
 * Now uploads videos to the server workspace and streams from API.
 */
export default function VideoPlayer() {
  const [activeTab, setActiveTab] = useState('local');
  const [videoSrc, setVideoSrc] = useState('');
  const [videoName, setVideoName] = useState('操作系统原理.mp4');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState('1.0');
  const [onlineUrl, setOnlineUrl] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [playlist, setPlaylist] = useState([]);

  const videoRef = useRef(null);
  const progressRef = useRef(null);

  // Sync playback speed to video element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = parseFloat(playbackSpeed);
    }
  }, [playbackSpeed]);

  // Sync volume to video element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  // Auto-play when new video source is loaded
  useEffect(() => {
    if (videoSrc && videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [videoSrc]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleProgressClick = (e) => {
    if (!videoRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    const newTime = pct * duration;
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e) => {
    const v = Number(e.target.value) / 100;
    setVolume(v);
    setIsMuted(v === 0);
  };

  // Load video file directly via blob URL (no server upload)
  const loadAndPlayVideo = useCallback((file) => {
    if (!file || !file.type.startsWith('video/')) return;

    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setVideoName(file.name);
    setActiveTab('local');
    setPlaylist((prev) => {
      const exists = prev.find((p) => p.name === file.name);
      if (exists) return prev;
      return [...prev, { name: file.name, url }];
    });
  }, []);

  // Drag-and-drop events
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    const videoFiles = files.filter((f) => f.type.startsWith('video/'));
    if (videoFiles.length > 0) {
      videoFiles.forEach((f, i) => {
        if (i === 0) {
          loadAndPlayVideo(f);
        } else {
          // Add to playlist
          const url = URL.createObjectURL(f);
          setPlaylist((prev) =>
            prev.find((p) => p.name === f.name) ? prev : [...prev, { name: f.name, url }]
          );
        }
      });
    }
  };

  // Click to select file
  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) loadAndPlayVideo(file);
  };

  // Play online URL
  const handleOnlinePlay = () => {
    const url = onlineUrl.trim();
    if (!url) return;
    setVideoSrc(url);
    setVideoName(url.split('/').pop() || '在线视频');
  };

  // Playlist item click
  const handlePlaylistItem = (item) => {
    setVideoSrc(item.url);
    setVideoName(item.name);
  };

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-850 min-w-0">
      {/* Tab bar */}
      <div className="flex items-center border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        {[
          { id: 'local', icon: Film, label: '本地视频' },
          { id: 'online', icon: Globe, label: '在线视频' },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === id
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Icon size={14} />
              {label}
            </span>
          </button>
        ))}
      </div>

      {/* Video title bar */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
        <Play size={14} className="text-blue-500 flex-shrink-0" />
        <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{videoName}</span>
        <label className="ml-auto cursor-pointer" title="打开本地文件">
          <FolderOpen size={14} className="text-gray-400 hover:text-blue-500 transition-colors" />
          <input
            type="file"
            accept="video/*"
            className="hidden"
            onChange={handleFileInputChange}
          />
        </label>
      </div>

      {/* Video display area */}
      <div className="flex-1 relative bg-black flex items-center justify-center min-h-0">
        {videoSrc ? (
          /* Real video player */
          <>
            <video
              ref={videoRef}
              src={videoSrc}
              className="w-full h-full object-contain"
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleVideoEnded}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />
            {/* Center play/pause overlay */}
            <button
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center group opacity-0 hover:opacity-100 transition-opacity"
            >
              <div className="w-16 h-16 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center">
                {isPlaying ? (
                  <Pause size={28} className="text-white" />
                ) : (
                  <Play size={28} className="text-white ml-1" />
                )}
              </div>
            </button>
          </>
        ) : (
          /* Pixel landscape placeholder */
          <div className="w-full h-full relative overflow-hidden">
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, #1a1a2e 0%, #16213e 30%, #0f3460 50%, #533483 70%, #e94560 85%, #f5a623 95%, #f7dc6f 100%)',
              }}
            />
            {Array.from({ length: 30 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-white rounded-full opacity-70"
                style={{
                  left: `${(i * 37 + 13) % 100}%`,
                  top: `${(i * 23 + 7) % 40}%`,
                }}
              />
            ))}
            <svg
              className="absolute bottom-0 w-full"
              viewBox="0 0 800 200"
              preserveAspectRatio="none"
              style={{ height: '35%' }}
            >
              <polygon
                fill="#1a1a2e"
                points="0,200 0,120 80,80 160,110 240,60 320,100 400,40 480,90 560,70 640,110 720,50 800,100 800,200"
              />
              <polygon
                fill="#0f0f23"
                points="0,200 0,150 100,120 200,140 300,100 400,130 500,90 600,120 700,100 800,140 800,200"
              />
            </svg>
            <button
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center group"
            >
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors">
                {isPlaying ? (
                  <Pause size={28} className="text-white" />
                ) : (
                  <Play size={28} className="text-white ml-1" />
                )}
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Playback controls */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-3 py-1.5">
        {/* Progress bar */}
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs text-gray-500 dark:text-gray-400 w-12 text-right tabular-nums">
            {formatTime(currentTime)}
          </span>
          <div
            ref={progressRef}
            className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full cursor-pointer relative group"
            onClick={handleProgressClick}
          >
            <div
              className="h-full bg-blue-500 rounded-full relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow" />
            </div>
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400 w-12 tabular-nums">
            {formatTime(duration)}
          </span>
        </div>

        {/* Control buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={togglePlay} className="text-gray-600 dark:text-gray-400 hover:text-blue-500">
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.currentTime = Math.max(0, currentTime - 10);
                }
              }}
              className="text-gray-600 dark:text-gray-400 hover:text-blue-500"
            >
              <SkipBack size={16} />
            </button>
            <button
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.currentTime = Math.min(duration, currentTime + 10);
                }
              }}
              className="text-gray-600 dark:text-gray-400 hover:text-blue-500"
            >
              <SkipForward size={16} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMuted((m) => !m)}
                className="text-gray-600 dark:text-gray-400 hover:text-blue-500"
              >
                {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : Math.round(volume * 100)}
                onChange={handleVolumeChange}
                className="w-16 h-1 accent-blue-500"
              />
            </div>
            <button className="text-gray-600 dark:text-gray-400 hover:text-blue-500">
              <Settings size={16} />
            </button>
            <button
              onClick={() => videoRef.current?.requestFullscreen?.()}
              className="text-gray-600 dark:text-gray-400 hover:text-blue-500"
            >
              <Maximize size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Playlist area */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 max-h-52 overflow-y-auto">
        {/* Playlist header */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100 dark:border-gray-700">
          <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            播放列表{playlist.length > 0 && <span className="ml-1 text-gray-400">({playlist.length})</span>}
          </span>
          <div className="flex items-center gap-2">
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(e.target.value)}
              className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border-0 rounded px-1.5 py-0.5 focus:outline-none"
            >
              {['0.5', '0.75', '1.0', '1.25', '1.5', '2.0'].map((s) => (
                <option key={s} value={s}>{s}x</option>
              ))}
            </select>
            <List size={14} className="text-gray-400" />
          </div>
        </div>

        {/* Playlist items */}
        {playlist.length > 0 && (
          <ul className="divide-y divide-gray-100 dark:divide-gray-700">
            {playlist.map((item) => (
              <li key={item.name}>
                <button
                  onClick={() => handlePlaylistItem(item)}
                  className={`w-full text-left px-3 py-1.5 text-xs truncate hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 ${
                    videoSrc === item.url ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-gray-700' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <Film size={12} className="flex-shrink-0 text-gray-400" />
                  <span className="truncate">{item.name}</span>
                  {videoSrc === item.url && <Play size={10} className="flex-shrink-0 ml-auto text-blue-500" />}
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Tab-specific content */}
        {activeTab === 'local' ? (
          <div
            className={`mx-3 my-2 border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer ${
              isDragOver
                ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('video-file-input').click()}
          >
            <input
              id="video-file-input"
              type="file"
              accept="video/*"
              multiple
              className="hidden"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) loadAndPlayVideo(file);
              }}
            />
            <Upload
              size={24}
              className={`mx-auto mb-2 transition-colors ${isDragOver ? 'text-blue-500' : 'text-gray-400'}`}
            />
            <p className={`text-sm transition-colors ${isDragOver ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
              {isDragOver ? '松开以添加视频' : '将本地视频文件拖拽到此处'}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">支持 MP4, MOV, AVI, MKV 等格式 · 点击也可选择</p>
          </div>
        ) : (
          <div className="px-3 py-3">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5">输入在线视频地址</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={onlineUrl}
                onChange={(e) => setOnlineUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleOnlinePlay()}
                placeholder="https://example.com/video.mp4"
                className="flex-1 px-3 py-1.5 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900 dark:text-gray-100 placeholder-gray-400"
              />
              <button
                onClick={handleOnlinePlay}
                disabled={!onlineUrl.trim()}
                className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                播放
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

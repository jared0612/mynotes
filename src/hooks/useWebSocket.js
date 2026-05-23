import { useEffect, useRef, useCallback } from 'react';

/**
 * Custom hook for WebSocket connection to listen for file changes.
 * Automatically reconnects on connection loss.
 *
 * @param {function} onFileChange - Callback invoked with { type, path, timestamp }
 *   type: 'change' | 'create' | 'delete' | 'createDir' | 'deleteDir'
 *   path: relative file path from workspace root
 */
export function useWebSocket(onFileChange) {
  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const onFileChangeRef = useRef(onFileChange);

  // Keep the callback ref up to date without re-establishing connection
  useEffect(() => {
    onFileChangeRef.current = onFileChange;
  }, [onFileChange]);

  const connect = useCallback(() => {
    // Determine WebSocket URL based on current location
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('[WS] Connected to server');
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (onFileChangeRef.current) {
          onFileChangeRef.current(data);
        }
      } catch (err) {
        console.error('[WS] Failed to parse message:', err);
      }
    };

    ws.onclose = () => {
      console.log('[WS] Disconnected. Will attempt to reconnect...');
      // Attempt to reconnect after 3 seconds
      reconnectTimerRef.current = setTimeout(() => {
        connect();
      }, 3000);
    };

    ws.onerror = (err) => {
      console.error('[WS] Error:', err);
      ws.close();
    };
  }, []);

  useEffect(() => {
    connect();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
    };
  }, [connect]);

  return wsRef;
}

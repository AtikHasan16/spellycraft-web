import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

const Turnstile = forwardRef(function Turnstile(
  { sitekey, onVerify, onExpire, onError },
  ref,
) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const callbacksRef = useRef({ onVerify, onExpire, onError });

  useEffect(() => {
    callbacksRef.current = { onVerify, onExpire, onError };
  }, [onVerify, onExpire, onError]);

  useImperativeHandle(
    ref,
    () => ({
      reset() {
        if (widgetIdRef.current !== null && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
        }
      },
    }),
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let active = true;
    let widgetId = null;
    let pollId;
    let timeoutId;

    const stopWaiting = () => {
      window.clearInterval(pollId);
      window.clearTimeout(timeoutId);
    };

    const renderWidget = () => {
      if (!active || !window.turnstile || widgetId !== null) return;

      try {
        widgetId = window.turnstile.render(container, {
          sitekey,
          callback: (token) => callbacksRef.current.onVerify(token),
          "expired-callback": () => callbacksRef.current.onExpire(),
          "error-callback": (err) => callbacksRef.current.onError(err),
        });
        widgetIdRef.current = widgetId;
        stopWaiting();
      } catch (err) {
        stopWaiting();
        callbacksRef.current.onError(err);
      }
    };

    renderWidget();
    if (widgetId === null) {
      pollId = window.setInterval(renderWidget, 100);
      timeoutId = window.setTimeout(() => {
        if (active && widgetId === null) {
          stopWaiting();
          callbacksRef.current.onError(
            new Error("Cloudflare Turnstile could not be loaded."),
          );
        }
      }, 15000);
    }

    return () => {
      active = false;
      stopWaiting();
      if (widgetId !== null && window.turnstile) {
        window.turnstile.remove(widgetId);
      }
      if (widgetIdRef.current === widgetId) widgetIdRef.current = null;
    };
  }, [sitekey]);

  return <div ref={containerRef} className="min-h-16.25" />;
});

export default Turnstile;

import React, {useState} from 'react';
import {Check, Copy, Download, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1B4332] bg-[#E8F0EC] hover:bg-[#DCE7E1] border border-[#C6D8CE] rounded-lg transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        Install App
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div className="bg-white border border-[#E5E4E0] rounded-xl w-full max-w-md overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-[#ECEAE4] flex items-center justify-between">
              <h2
                id="pwa-install-guide-title"
                className="font-display text-lg font-semibold text-[#181715]"
              >
                Install Sorel Coffee
              </h2>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="p-2 text-[#6B6862] hover:text-[#181715] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm text-[#57534E]">
              {isIOS ? (
                <div className="space-y-2">
                  <p className="font-medium text-[#181715]">
                    Install on iPhone or iPad (Safari):
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5">
                    <li>
                      Open this app in <strong>Safari</strong> (in a standalone browser tab).
                    </li>
                    <li>
                      Tap the <strong>Share</strong> icon in the Safari toolbar.
                    </li>
                    <li>
                      Scroll down and tap <strong>Add to Home Screen</strong>.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="font-medium text-[#181715]">
                    Install on Tablet, Android, or Desktop:
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5">
                    <li>
                      Open the app in its own <strong>Chrome</strong> or <strong>Edge</strong> tab (outside the embedded preview frame).
                    </li>
                    <li>
                      Click the <strong>Install App</strong> button here or the install icon in the browser address bar.
                    </li>
                    <li>
                      On Android Chrome, open the menu and tap <strong>Add to Home screen</strong>.
                    </li>
                  </ol>
                </div>
              )}

              <div className="pt-2">
                <p className="text-xs font-medium text-[#6B6862] mb-1.5">
                  App Address
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={typeof window !== 'undefined' ? window.location.origin : ''}
                    aria-label="Application URL"
                    className="flex-1 px-3 py-2 text-xs font-mono bg-[#FAF9F7] border border-[#E5E4E0] rounded-lg text-[#181715]"
                  />
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#181715] bg-white border border-[#E5E4E0] hover:bg-[#F2F1ED] rounded-lg transition-colors whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#15803D]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#FAF9F7] border-t border-[#ECEAE4] flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

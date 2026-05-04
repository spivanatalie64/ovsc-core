/**
 * AJS Electron Shim
 * 
 * This file is injected into the Servo/SpiderMonkey runtime before VSCode loads.
 * It provides the "Bullshit Electron" overlay, lying to Monaco and VSCode about
 * the environment, intercepting Chromium-specific layout requests and IPC calls,
 * and routing them through the AcreetionOS FFI bridge (window.AJS / window.AcreetionOS).
 */

export function injectShim() {
    console.log("Injecting AJS Electron Shim...");

    // Mock process.versions for Electron detection
    if (typeof (window as any).process === 'undefined') {
        (window as any).process = { versions: {} };
    }
    (window as any).process.versions.electron = '99.0.0-ajs-shim';
    (window as any).process.versions.chrome = '99.0.0-ajs-shim';

    // Mock the IPC Renderer
    const ipcRenderer = {
        send: (channel: string, ...args: any[]) => {
            // console.log(`[IPC SEND] ${channel}`, args);
            // Route to FlatBuffers/FFI here in the future
        },
        on: (channel: string, listener: Function) => {
            // console.log(`[IPC ON] ${channel}`);
        },
        invoke: async (channel: string, ...args: any[]) => {
            // console.log(`[IPC INVOKE] ${channel}`, args);
            return null; // Resolve via FFI
        }
    };

    // Attempt to mock `require('electron')` if VSCode tries to use it in the browser environment
    const _originalRequire = (window as any).require;
    if (_originalRequire) {
        (window as any).require = function (module: string) {
            if (module === 'electron') {
                return { ipcRenderer };
            }
            return _originalRequire.apply(this, arguments);
        };
    }
    
    console.log("AJS Electron Shim injected successfully.");
}

// Auto-execute if loaded directly
injectShim();

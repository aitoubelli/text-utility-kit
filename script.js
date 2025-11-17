function createApp() {
    return {
        activeTab: 'base64',
        darkMode: false,

        // Base64 tool data
        base64: {
            input: '',
            output: '',
            inputCopied: false,
            outputCopied: false
        },

        // URL tool data
        url: {
            input: '',
            output: '',
            inputCopied: false,
            outputCopied: false
        },

        // HTML entities tool data
        html: {
            input: '',
            output: '',
            inputCopied: false,
            outputCopied: false
        },

        // Dark mode initialization and persistence
        mounted() {
            const savedDarkMode = localStorage.getItem('textUtilityKit-darkMode');
            if (savedDarkMode !== null) {
                this.darkMode = JSON.parse(savedDarkMode);
            } else {
                this.darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
            }
            this.updateDarkModeUI(this.darkMode);
        },

        updateDarkMode(event) {
            this.darkMode = event.target.checked;
            this.updateDarkModeUI(this.darkMode);
        },

        updateDarkModeUI(newValue) {
            localStorage.setItem('textUtilityKit-darkMode', JSON.stringify(newValue));
            document.documentElement.classList.toggle('dark', newValue);
        },

        // ============ BASE64 TOOL FUNCTIONS ============
        base64Encode() {
            try {
                if (!this.base64.input.trim()) {
                    this.base64.output = 'Error: Please enter text to encode';
                    return;
                }

                const encoded = btoa(unescape(encodeURIComponent(this.base64.input)));
                this.base64.output = encoded;

            } catch (error) {
                this.base64.output = `Error: ${error.message}`;
            }
        },

        base64Decode() {
            try {
                if (!this.base64.input.trim()) {
                    this.base64.output = 'Error: Please enter Base64 string to decode';
                    return;
                }

                const decoded = decodeURIComponent(escape(atob(this.base64.input.trim())));
                this.base64.output = decoded;

            } catch (error) {
                this.base64.output = `Error: Invalid Base64 string - ${error.message}`;
            }
        },

        // ============ URL TOOL FUNCTIONS ============
        urlEncode() {
            try {
                if (!this.url.input.trim()) {
                    this.url.output = 'Error: Please enter text to encode';
                    return;
                }

                const encoded = encodeURIComponent(this.url.input);
                this.url.output = encoded;

            } catch (error) {
                this.url.output = `Error: ${error.message}`;
            }
        },

        urlDecode() {
            try {
                if (!this.url.input.trim()) {
                    this.url.output = 'Error: Please enter URL-encoded string to decode';
                    return;
                }

                const decoded = decodeURIComponent(this.url.input);
                this.url.output = decoded;

            } catch (error) {
                this.url.output = `Error: Invalid URL encoding - ${error.message}`;
            }
        },

        // ============ HTML ENTITIES TOOL FUNCTIONS ============
        htmlEncode() {
            try {
                if (!this.html.input.trim()) {
                    this.html.output = 'Error: Please enter text to encode';
                    return;
                }

                const encoded = this.html.input
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#39;')
                    .replace(/\//g, '&#x2F;');

                this.html.output = encoded;

            } catch (error) {
                this.html.output = `Error: ${error.message}`;
            }
        },

        htmlDecode() {
            try {
                if (!this.html.input.trim()) {
                    this.html.output = 'Error: Please enter HTML entities to decode';
                    return;
                }

                const decoded = this.html.input
                    .replace(/&amp;/g, '&')
                    .replace(/&lt;/g, '<')
                    .replace(/&gt;/g, '>')
                    .replace(/&quot;/g, '"')
                    .replace(/&#39;/g, "'")
                    .replace(/&#x2F;/g, '/');

                this.html.output = decoded;

            } catch (error) {
                this.html.output = `Error: Invalid HTML entities - ${error.message}`;
            }
        },

        // ============ UTILITY FUNCTIONS ============
        copyInput(toolName) {
            const tool = this[toolName];

            if (!tool.input.trim()) {
                return;
            }

            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(tool.input).then(() => {
                    tool.inputCopied = true;
                    setTimeout(() => { tool.inputCopied = false; }, 1000);
                }).catch(() => {
                    this.fallbackCopyTextToClipboard(tool.input, toolName, true);
                });
            } else {
                this.fallbackCopyTextToClipboard(tool.input, toolName, true);
            }
        },

        copyOutput(toolName) {
            const tool = this[toolName];

            if (!tool.output) {
                return;
            }

            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(tool.output).then(() => {
                    tool.outputCopied = true;
                    setTimeout(() => { tool.outputCopied = false; }, 1000);
                }).catch(() => {
                    this.fallbackCopyTextToClipboard(tool.output, toolName, false);
                });
            } else {
                this.fallbackCopyTextToClipboard(tool.output, toolName, false);
            }
        },

        fallbackCopyTextToClipboard(text, toolName, isInput = false) {
            const tool = this[toolName];

            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.top = '0';
            textArea.style.left = '0';
            textArea.style.position = 'fixed';

            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();

            try {
                const successful = document.execCommand('copy');
                if (successful) {
                    if (isInput) {
                        tool.inputCopied = true;
                        setTimeout(() => { tool.inputCopied = false; }, 1000);
                    } else {
                        tool.outputCopied = true;
                        setTimeout(() => { tool.outputCopied = false; }, 1000);
                    }
                }
            } catch (err) {
                console.error('Fallback: Oops, unable to copy', err);
            }

            document.body.removeChild(textArea);
        },

        clearTool(toolName) {
            const tool = this[toolName];
            if (tool) {
                tool.input = '';
                tool.output = '';
                tool.inputCopied = false;
                tool.outputCopied = false;
            }
        }
    };
}

// ============ APP INITIALIZATION ============
document.addEventListener('DOMContentLoaded', function () {
    PetiteVue.createApp({
        ...createApp()
    }).mount();

    console.log('Text Utility Kit initialized successfully!');
});

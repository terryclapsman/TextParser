/**
 * @name TextCounter
 * @author TerryClapsman
 * @version 1.2.0
 * @description Ну типо Ctrl + F но быстро
 */

module.exports = (_ => {
	return class TextCounter {
		constructor(meta) {
			for (let key in meta) this[key] = meta[key];
		}

		getName() { return this.name; }
		getAuthor() { return this.author; }
		getVersion() { return this.version; }
		getDescription() { return this.description; }

		load() {}
		
		start() {
			this.injectStyles();
			this.setupTextListener();
		}

		stop() {
			document.removeEventListener("mouseup", this.mouseUpHandler);
			document.removeEventListener("selectionchange", this.selectionChangeHandler);
			const tooltip = document.getElementById("text-counter-tooltip");
			if (tooltip) tooltip.remove();
			this.removeStyles();
		}

		injectStyles() {
			if (document.getElementById("text-counter-styles")) return;
			
			const style = document.createElement("style");
			style.id = "text-counter-styles";
			style.textContent = `
				#text-counter-tooltip {
					position: fixed;
					background: #2c2f33;
					color: #fff;
					padding: 12px 16px;
					border-radius: 8px;
					font-size: 14px;
					font-weight: 600;
					z-index: 10000;
					pointer-events: none;
					border: 2px solid #7289da;
					box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
					white-space: nowrap;
					font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", sans-serif;
				}
			`;
			document.head.appendChild(style);
		}

		removeStyles() {
			const style = document.getElementById("text-counter-styles");
			if (style) style.remove();
		}

		setupTextListener() {
			this.mouseUpHandler = (e) => {
				const selection = window.getSelection();
				const selectedText = selection.toString().trim();

				if (!selectedText || selectedText.length < 1) {
					const oldTooltip = document.getElementById("text-counter-tooltip");
					if (oldTooltip) oldTooltip.remove();
					return;
				}

				try {
					const range = selection.getRangeAt(0);
					const rect = range.getBoundingClientRect();

					const count = this.countTextInMessages(selectedText);

					let tooltip = document.getElementById("text-counter-tooltip");
					if (tooltip) tooltip.remove();

					tooltip = document.createElement("div");
					tooltip.id = "text-counter-tooltip";
					tooltip.textContent = `Найдено: ${count}`;
					
					tooltip.style.left = (rect.left + rect.width / 2 - 50) + "px";
					tooltip.style.top = (rect.top - 40) + "px";
					
					document.body.appendChild(tooltip);

				} catch (e) {
					console.error("TextCounter Error:", e);
				}
			};

			this.selectionChangeHandler = () => {
				const selection = window.getSelection();
				if (!selection.toString().trim()) {
					const tooltip = document.getElementById("text-counter-tooltip");
					if (tooltip) tooltip.remove();
				}
			};

			document.addEventListener("mouseup", this.mouseUpHandler);
			document.addEventListener("selectionchange", this.selectionChangeHandler);
		}

		countTextInMessages(searchText) {
			let count = 0;
			const searchLower = searchText.toLowerCase();
			const searchRegex = new RegExp(this.escapeRegex(searchText), 'gi');

			try {
				const messages = document.querySelectorAll('[role="article"]');
				
				messages.forEach(msg => {
					const text = msg.innerText;
					if (!text) return;
					
					const matches = text.match(searchRegex);
					if (matches) {
						count += matches.length;
					}
				});

			} catch (e) {
				console.error("Error counting:", e);
			}

			return count;
		}

		escapeRegex(string) {
			return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		}
	};
})();

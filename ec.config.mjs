import { defineEcConfig } from '@astrojs/starlight/expressive-code';
import { copyNewLines } from './src/plugins/copy.mjs';
import { terminal } from './src/plugins/terminal.mjs';

export default defineEcConfig({
	defaultProps: { wrap: true },
	plugins: [terminal(), copyNewLines()],
	styleOverrides: {
		borderRadius: '0',
		borderWidth: '1px',
		borderColor: 'var(--line)',
		frames: {
			editorTabBarBackground: 'var(--panel)',
			editorTabBarBorderBottomColor: 'var(--line)',
			editorActiveTabBorderColor: 'transparent',
			editorActiveTabIndicatorTopColor: 'transparent',
			editorActiveTabIndicatorBottomColor: 'var(--line)',
			terminalTitlebarBackground: 'var(--panel)',
			terminalTitlebarBorderBottomColor: 'var(--line)',
			inlineButtonBorderOpacity: '0',
		},
		// See-through, so the code stays easier to see than the marker, in light and dark.
		textMarkers: {
			insBackground: 'rgb(46 160 67 / 0.1)',
			insBorderColor: 'rgb(46 160 67 / 0.5)',
			insDiffIndicatorColor: 'rgb(46 160 67 / 0.9)',
			delBackground: 'rgb(218 54 51 / 0.09)',
			delBorderColor: 'rgb(218 54 51 / 0.45)',
			delDiffIndicatorColor: 'rgb(218 54 51 / 0.9)',
			lineMarkerAccentWidth: '4px',
		},
	},
});

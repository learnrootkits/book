// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://book.learnrootkits.com',
	integrations: [
		starlight({
			title: 'The Rootkit Book',
			description:
				'A step-by-step guide to building a Linux kernel rootkit, one mechanism at a time. For education and authorized testing only.',
			components: { PageTitle: './src/components/PageTitle.astro', Hero: './src/components/Hero.astro', SocialIcons: './src/components/SiteLinks.astro', ThemeSelect: './src/components/ThemeSelect.astro', PageSidebar: './src/components/PageSidebar.astro', Search: './src/components/Search.astro' },
			customCss: ['./src/styles/custom.css'],
			logo: { light: './src/assets/logo-light.svg', dark: './src/assets/logo-dark.svg', alt: '' },
			head: [
				// Share the light/dark choice with learnrootkits.com via a parent-domain cookie. Runs before Starlight's theme provider so there is no flash.
				{ tag: 'script', content: "(function(){try{var m=document.cookie.match(/(?:^|;\\s*)rk-theme=(light|dark)/);if(m){localStorage.setItem('starlight-theme',m[1]);document.documentElement.dataset.theme=m[1];}}catch(e){}})();" },
				{ tag: 'link', attrs: { rel: 'preload', href: '/fonts/figtree.woff2', as: 'font', type: 'font/woff2', crossorigin: true } },
				{ tag: 'meta', attrs: { property: 'og:image', content: 'https://book.learnrootkits.com/card.png' } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{ tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: 'https://book.learnrootkits.com/card.png' } },
			],
			sidebar: [
				{ label: 'Introduction', slug: 'introduction' },
				{
					label: 'Getting started',
					items: [
						{ label: 'Setting up a lab', slug: 'getting-started/setting-up-a-lab' },
						{ label: 'Your first module', slug: 'getting-started/first-module' },
					],
				},
				{
					label: 'I. Foundations',
					items: [
						{
							label: '1. Meet the kernel',
							items: [
								{ label: 'Overview', slug: 'foundations/meet-the-kernel' },
								{ label: '1.1 What is a rootkit?', slug: 'foundations/meet-the-kernel/what-is-a-rootkit' },
								{ label: '1.2 What is a kernel?', slug: 'foundations/meet-the-kernel/what-is-a-kernel' },
								{ label: '1.3 Memory and the processor', slug: 'foundations/meet-the-kernel/memory-and-processor' },
								{ label: '1.4 Processes', slug: 'foundations/meet-the-kernel/processes' },
								{ label: '1.5 Catching a hidden process', slug: 'foundations/meet-the-kernel/catching-a-hidden-process' },
								{ label: '1.6 Separate memory', slug: 'foundations/meet-the-kernel/separate-memory' },
								{ label: '1.7 Protection rings', slug: 'foundations/meet-the-kernel/protection-rings' },
								{ label: '1.8 System calls', slug: 'foundations/meet-the-kernel/system-calls' },
								{ label: '1.9 Following a program', slug: 'foundations/meet-the-kernel/following-a-program' },
								{ label: '1.10 Inside the kernel', slug: 'foundations/meet-the-kernel/inside-the-kernel' },
							],
						},
						{
							label: '2. Your first kernel module',
							items: [
								{ label: 'Overview', slug: 'foundations/first-kernel-module' },
								{ label: '2.1 A module at work', slug: 'foundations/first-kernel-module/a-module-at-work' },
								{ label: '2.2 Hello, kernel', slug: 'foundations/first-kernel-module/hello-kernel' },
								{ label: '2.3 When loading fails', slug: 'foundations/first-kernel-module/when-loading-fails' },
								{ label: '2.4 Reading a crash report', slug: 'foundations/first-kernel-module/reading-a-crash-report' },
								{ label: '2.5 Watching other programs', slug: 'foundations/first-kernel-module/watching-other-programs' },
								{ label: '2.6 Giving yourself root', slug: 'foundations/first-kernel-module/giving-yourself-root' },
								{ label: '2.7 Catching it', slug: 'foundations/first-kernel-module/what-it-leaves-behind' },
								{ label: '2.8 Recording every load', slug: 'foundations/first-kernel-module/recording-every-load' },
							],
						},
						{
							label: '3. State and ownership',
							items: [
								{ label: 'Overview', slug: 'foundations/state-and-ownership' },
								{ label: '3.1 Remembering a setting', slug: 'foundations/state-and-ownership/remembering-a-setting' },
								{ label: '3.2 Asking for memory', slug: 'foundations/state-and-ownership/asking-for-memory' },
								{ label: '3.3 Memory that is lost', slug: 'foundations/state-and-ownership/lost-memory' },
								{ label: '3.4 Undoing a failed load', slug: 'foundations/state-and-ownership/undoing-a-failed-load' },
								{ label: '3.5 A file for the state', slug: 'foundations/state-and-ownership/state-file' },
							],
						},
						{
							label: '4. Talking to user space',
							items: [
								{ label: 'Overview', slug: 'foundations/talking-to-user-space' },
								{ label: '4.1 Answering a read', slug: 'foundations/talking-to-user-space/answering-a-read' },
								{ label: '4.2 Removing the file in time', slug: 'foundations/talking-to-user-space/removing-the-file' },
								{ label: '4.3 Taking an order', slug: 'foundations/talking-to-user-space/taking-an-order' },
								{ label: '4.4 Copying from a program', slug: 'foundations/talking-to-user-space/copying-from-a-program' },
								{ label: '4.5 Finding the file', slug: 'foundations/talking-to-user-space/finding-the-file' },
							],
						},
						{ label: 'Project: a rootkit detector', slug: 'foundations/rootkit-detector' },
					],
				},
				{ label: 'Glossary', slug: 'glossary' },
			],
		}),
	],
});

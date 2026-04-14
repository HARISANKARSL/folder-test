import type { Config } from "tailwindcss";

export default {
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
		"./packages/ui/src/**/*.{ts,tsx}",
		"./packages/widgets/src/**/*.{ts,tsx}",
	],
	safelist: [
		'col-span-1',
		'col-span-2',
		'col-span-3',
		'col-span-full',
		'lg:col-span-1',
		'lg:col-span-2',
		'lg:col-span-3',
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				'sans': ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'], /* Primary UI font - compact professional */
				'ui': ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'], /* Navbar, buttons, cards */
				'display': ['Merriweather', 'serif'], /* Hero titles, section headings */
				'heritage': ['Merriweather', 'serif'], /* Cultural content */
				'serif': ['Merriweather', 'serif'], /* Display text */
				'mono': ['Roboto Mono', 'monospace'], /* Ritual IDs, metadata */
			},
		colors: {
			// Core System Colors
			border: 'hsl(var(--border))',
			input: 'hsl(var(--input))',
			ring: 'hsl(var(--ring))',
			background: 'hsl(var(--background))',
			foreground: 'hsl(var(--foreground))',
			
			// BentoBox Gradient System - Coordinated Sets
			'bento-1-start': 'hsl(35 50% 97%)', // Pale cream
			'bento-1-end': 'hsl(35 40% 94%)',   // Warm cream
			'bento-2-start': 'hsl(82 25% 95%)', // Sage mist
			'bento-2-end': 'hsl(82 20% 88%)',   // Sage light
			'bento-3-start': 'hsl(22 50% 96%)', // Saffron whisper
			'bento-3-end': 'hsl(22 45% 90%)',   // Saffron light
			'bento-4-start': 'hsl(200 30% 96%)', // Sky whisper
			'bento-4-end': 'hsl(200 25% 90%)',   // Sky light
			'bento-5-start': 'hsl(280 20% 96%)', // Lavender whisper
			'bento-5-end': 'hsl(280 15% 90%)',   // Lavender light
			'bento-6-start': 'hsl(50 40% 96%)',  // Gold whisper
			'bento-6-end': 'hsl(50 35% 90%)',    // Gold light
			
			// Portal-specific theme colors
			user: {
				primary: '76 60 63', // #4C5C3F
				accent: '21 54 17', // #C66C2C
				background: '44 37 34' // #F3EFE9
			},
			heritage: {
				primary: '32 23 18', // #5C3D2E
				accent: '27 53 41', // #DD7230
				background: '42 37 32' // #FBF5EF
			},
			service: {
				primary: '206 43 32', // #233142
				accent: '358 89 67', // #F95959
				background: '0 0 96' // #F4F4F4
			},
			
			// Primary Brand (Forest Green #4C5C3F)
			primary: {
				DEFAULT: 'hsl(var(--primary))',
				foreground: 'hsl(var(--primary-foreground))',
				light: 'hsl(var(--primary-light))',
				dark: 'hsl(var(--primary-dark))'
			},
			
			// Accent (Deep Saffron #C66C2C)
			accent: {
				DEFAULT: 'hsl(var(--accent))',
				foreground: 'hsl(var(--accent-foreground))',
				light: 'hsl(var(--accent-light))',
				dark: 'hsl(var(--accent-dark))'
			},
			
			// Secondary (Sand Beige #F3EFE9)
			secondary: {
				DEFAULT: 'hsl(var(--secondary))',
				foreground: 'hsl(var(--secondary-foreground))'
			},
			
			// UI State Colors
			muted: {
				DEFAULT: 'hsl(var(--muted))', // Soft Gray #A7A7A7
				foreground: 'hsl(var(--muted-foreground))'
			},
			success: {
				DEFAULT: 'hsl(var(--success))', // Sage Green #D5E3D0
				foreground: 'hsl(var(--success-foreground))'
			},
			warning: {
				DEFAULT: 'hsl(var(--warning))', // Mild Ochre #F5CBA7
				foreground: 'hsl(var(--warning-foreground))'
			},
			destructive: {
				DEFAULT: 'hsl(var(--destructive))',
				foreground: 'hsl(var(--destructive-foreground))'
			},
			
			// Surface Colors
			card: {
				DEFAULT: 'hsl(var(--card))', // White for cards
				foreground: 'hsl(var(--card-foreground))',
				alt: 'hsl(var(--card-alt))' // Pale cream alternative
			},
			popover: {
				DEFAULT: 'hsl(var(--popover))',
				foreground: 'hsl(var(--popover-foreground))'
			},
			
			// Component System
			sidebar: {
				DEFAULT: 'hsl(var(--sidebar-background))',
				foreground: 'hsl(var(--sidebar-foreground))',
				primary: 'hsl(var(--sidebar-primary))',
				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
				accent: 'hsl(var(--sidebar-accent))',
				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
				border: 'hsl(var(--sidebar-border))',
				ring: 'hsl(var(--sidebar-ring))'
			}
		},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				'fade-in': {
					'0%': { opacity: '0', transform: 'translateY(20px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'fade-in-scale': {
					'0%': { opacity: '0', transform: 'scale(0.95) translateY(10px)' },
					'100%': { opacity: '1', transform: 'scale(1) translateY(0)' }
				},
				'slide-up': {
					'0%': { transform: 'translateY(30px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' }
				},
				'float': {
					'0%, 100%': { transform: 'translateY(0px)' },
					'50%': { transform: 'translateY(-6px)' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.6s ease-out',
				'fade-in-scale': 'fade-in-scale 0.5s ease-out',
				'slide-up': 'slide-up 0.7s ease-out',
				'float': 'float 3s ease-in-out infinite'
			},
			backgroundImage: {
				'gradient-primary': 'var(--gradient-primary)',
				'gradient-secondary': 'var(--gradient-secondary)',
				'gradient-hero': 'var(--gradient-hero)',
				// BentoBox gradient variants
				'bento-1': 'linear-gradient(135deg, hsl(var(--bento-1-start)), hsl(var(--bento-1-end)))',
				'bento-2': 'linear-gradient(135deg, hsl(var(--bento-2-start)), hsl(var(--bento-2-end)))',
				'bento-3': 'linear-gradient(135deg, hsl(var(--bento-3-start)), hsl(var(--bento-3-end)))',
				'bento-4': 'linear-gradient(135deg, hsl(var(--bento-4-start)), hsl(var(--bento-4-end)))',
				'bento-5': 'linear-gradient(135deg, hsl(var(--bento-5-start)), hsl(var(--bento-5-end)))',
				'bento-6': 'linear-gradient(135deg, hsl(var(--bento-6-start)), hsl(var(--bento-6-end)))',
				// Legacy gradient support
				'gradient-bento-primary': 'linear-gradient(135deg, hsl(var(--primary) / 0.1), hsl(var(--accent) / 0.2))',
				'gradient-bento-accent': 'linear-gradient(135deg, hsl(var(--accent) / 0.1), hsl(var(--secondary) / 0.3))',
				'gradient-bento-surface': 'linear-gradient(135deg, hsl(var(--secondary) / 0.4), hsl(var(--primary) / 0.1))',
				'gradient-bento-emerald': 'linear-gradient(135deg, hsl(157 34% 28% / 0.1), hsl(40 65% 70% / 0.2))',
				'gradient-bento-saffron': 'linear-gradient(135deg, hsl(30 75% 65% / 0.1), hsl(45 35% 94% / 0.3))',
				'gradient-bento-forest': 'linear-gradient(135deg, hsl(82 20% 25% / 0.1), hsl(25 40% 50% / 0.2))'
			},
			boxShadow: {
				'soft': 'var(--shadow-soft)',
				'medium': 'var(--shadow-medium)',
				'strong': 'var(--shadow-strong)',
				'elev-1': 'var(--elev-1)',
				'elev-2': 'var(--elev-2)',
				'elev-3': 'var(--elev-3)'
			},
			transitionDuration: {
				'400': '400ms'
			},
			spacing: {
				'grid-xs': 'var(--spacing-xs)',
				'grid-sm': 'var(--spacing-sm)', 
				'grid-md': 'var(--spacing-md)',
				'grid-lg': 'var(--spacing-lg)',
				'grid-xl': 'var(--spacing-xl)'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
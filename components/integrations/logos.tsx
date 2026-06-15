import React from 'react';
import { 
  Mail, Calendar, Video, MessageSquare, BookOpen, Database, 
  CheckSquare, ShieldAlert, Award, Sparkles, Star, Search,
  Terminal, BarChart, CreditCard, Share2, Globe, Flame
} from 'lucide-react';

export const renderIntegrationLogo = (icon: string, isDarkMode: boolean, size = 24) => {
  
  switch (icon.toLowerCase()) {
    case 'gmail':
      return (
        <svg viewBox="0 0 48 48" width={size} height={size}>
          <path fill="#4285F4" d="M45 16.2V38c0 2.2-1.8 4-4 4H34V16.2l11 0z" />
          <path fill="#34A853" d="M14 42H7c-2.2 0-4-1.8-4-4V16.2l11 25.8z" />
          <path fill="#FBBC05" d="M3 16.2V9c0-2.2 1.8-4 4-4h7v11.2H3z" />
          <path fill="#EA4335" d="M45 16.2H34V5h7c2.2 0 4 1.8 4 4v7.2z" />
          <path fill="#C5221F" d="M34 5L24 13 14 5v11.2h20V5z" />
        </svg>
      );
      
    case 'outlook':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size}>
          <path d="M1.5 5.25L10.5 1.5v21l-9-3.75V5.25z" fill="#0072C6" />
          <path d="M10.5 1.5l12 3.75v13.5l-12 3.75V1.5z" fill="#0072C6" opacity="0.85" />
          <path d="M14.25 7.5h4.5v1.5h-4.5V7.5zm0 3.75h4.5v1.5h-4.5v-1.5zm0 3.75h4.5v1.5h-4.5v-1.5z" fill="#FFF" />
          <text x="6" y="15.5" fill="#FFF" fontSize="11" fontWeight="bold" fontFamily="Arial">O</text>
        </svg>
      );
      
    case 'google_calendar':
      return (
        <svg viewBox="0 0 48 48" width={size} height={size}>
          <path fill="#4285F4" d="M38 42H10c-2.2 0-4-1.8-4-4V10c0-2.2 1.8-4 4-4h28c2.2 0 4 1.8 4 4v28c0 2.2-1.8 4-4 4z" />
          <path fill="#FFF" d="M12 12h24v24H12z" />
          <path fill="#EAEAEA" d="M12 12h24v6H12z" />
          <text x="24" y="32" fill="#4285F4" fontSize="15" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">31</text>
        </svg>
      );
      
    case 'outlook_calendar':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size}>
          <rect width="24" height="24" rx="5" fill="#0072C6" />
          <path d="M5 8h14v11H5V8z" fill="#FFF" />
          <rect x="7" y="10" width="3" height="3" fill="#0072C6" />
          <rect x="11" y="10" width="3" height="3" fill="#EAEAEA" />
          <rect x="15" y="10" width="2" height="3" fill="#EAEAEA" />
          <rect x="7" y="14" width="3" height="3" fill="#EAEAEA" />
          <rect x="11" y="14" width="3" height="3" fill="#EAEAEA" />
          <rect x="15" y="14" width="2" height="3" fill="#EAEAEA" />
          <path d="M8 5h2v2H8V5zm6 0h2v2h-2V5z" fill="#FFF" />
        </svg>
      );
      
    case 'cal_com':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill={isDarkMode ? '#F3F4F6' : '#111827'} />
          <path d="M7 16V8h3.5c1.4 0 2.5.8 2.5 2s-1.1 2-2.5 2H9v4H7zm2-6v2h1.5c.6 0 1-.4 1-1s-.4-1-1-1H9z" fill={isDarkMode ? '#111827' : '#FFFFFF'} />
          <circle cx="15.5" cy="15.5" r="1.5" fill="#10B981" />
        </svg>
      );
      
    case 'calendly':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#006BFF" />
          <path d="M8 8.5C8 7.67 8.67 7 9.5 7h5c.83 0 1.5.67 1.5 1.5v7c0 .83-.67 1.5-1.5 1.5h-5C8.67 17 8 16.33 8 15.5v-7z" fill="#FFF" />
          <path d="M12 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" fill="#006BFF" />
        </svg>
      );
      
    case 'teams':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size}>
          <rect width="24" height="24" rx="6" fill="#4B53BC" />
          <circle cx="9" cy="9" r="2.5" fill="#FFF" />
          <path d="M5 15.5C5 13 8 13 9 13s4 0 4 2.5v1H5v-1z" fill="#FFF" />
          <circle cx="15.5" cy="8" r="2" fill="#EAEAEA" opacity="0.9" />
          <path d="M12.5 13c.5-1 1.5-1.5 3-1.5s3.5.5 3.5 2v1h-6.5v-1.5z" fill="#EAEAEA" opacity="0.9" />
        </svg>
      );
      
    case 'zoom':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#2D8CFF"/>
          <path d="M6 9a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9z" fill="#FFFFFF"/>
          <path d="M15.5 10.556l2.368-1.579A.5.5 0 0 1 18.67 9.38v5.24a.5.5 0 0 1-.802.403l-2.368-1.578v-2.89z" fill="#FFFFFF"/>
        </svg>
      );
      
    case 'slack':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523 2.528 2.528 0 0 1-2.522-2.523 2.528 2.528 0 0 1 2.522-2.52h2.52v2.52zM6.302 15.165a2.528 2.528 0 0 1 2.52-2.52h5.043a2.528 2.528 0 0 1 2.522 2.52v5.043a2.528 2.528 0 0 1-2.522 2.52H8.822a2.528 2.528 0 0 1-2.52-2.52v-5.043z" fill="#E01E5A"/>
          <path d="M8.822 5.042a2.528 2.528 0 0 1-2.52-2.52 2.528 2.528 0 0 1 2.52-2.522 2.528 2.528 0 0 1 2.52 2.522v2.52h-2.52zM8.822 6.302a2.528 2.528 0 0 1 2.52 2.52v5.043a2.528 2.528 0 0 1-2.52 2.522H3.778a2.528 2.528 0 0 1-2.522-2.52V8.822a2.528 2.528 0 0 1 2.522-2.52h5.043z" fill="#36C5F0"/>
          <path d="M18.958 8.822a2.528 2.528 0 0 1 2.52-2.52 2.528 2.528 0 0 1 2.522 2.52 2.528 2.528 0 0 1-2.522 2.52h-2.52v-2.52zM17.698 8.822a2.528 2.528 0 0 1-2.52 2.52h-5.043a2.528 2.528 0 0 1-2.522-2.52V3.778a2.528 2.528 0 0 1 2.522-2.522h5.043a2.528 2.528 0 0 1 2.52 2.522v5.044z" fill="#2EB67D"/>
          <path d="M15.165 18.958a2.528 2.528 0 0 1 2.52 2.52 2.528 2.528 0 0 1-2.52 2.522 2.528 2.528 0 0 1-2.52-2.522v-2.52h2.52zM15.165 17.698a2.528 2.528 0 0 1-2.52-2.52v-5.043a2.528 2.528 0 0 1 2.52-2.522h5.043a2.528 2.528 0 0 1 2.522 2.52v5.043a2.528 2.528 0 0 1-2.522 2.52H15.165z" fill="#ECB22E"/>
        </svg>
      );
      
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#5865F2" />
          <path d="M17.4 6.8c-.8-.7-1.8-1.1-2.9-1.2l-.1.2c1 .3 2 .8 2.9 1.4-1-.5-2-.9-3.2-1.1-1.2-.2-2.4-.2-3.6 0-1.2.2-2.2.6-3.2 1.1.9-.6 1.9-1.1 2.9-1.4l-.1-.2c-1.1.1-2.1.5-2.9 1.2C3.6 9.8 3 13.1 3.4 16.5c1 1 2.4 1.6 3.8 1.6l.8-1c-.8-.2-1.5-.7-2.2-1.2h.1c1.2.6 2.5 1 3.9 1.1s2.7-.1 3.9-1.1c-.7.5-1.4 1-2.2 1.2l.8 1c1.4 0 2.8-.6 3.8-1.6.4-3.4-.2-6.7-1.8-9.7zM9.4 13.8c-.7 0-1.3-.6-1.3-1.3s.6-1.3 1.3-1.3c.7 0 1.3.6 1.3 1.3s-.6 1.3-1.3 1.3zm5.2 0c-.7 0-1.3-.6-1.3-1.3s.6-1.3 1.3-1.3c.7 0 1.3.6 1.3 1.3s-.6 1.3-1.3 1.3z" fill="#FFF" />
        </svg>
      );
      
    case 'notion':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <path fillRule="evenodd" clipRule="evenodd" d="M4.2 3h15.6c.7 0 1.2.5 1.2 1.2v15.6c0 .7-.5 1.2-1.2 1.2H4.2A1.2 1.2 0 0 1 3 19.8V4.2C3 3.5 3.5 3 4.2 3zm2.5 3.5V17c0 .3.2.5.5.5h.7c.3 0 .5-.2.5-.5V8.2l7.2 9.2c.2.3.5.4.8.4h1.4c.3 0 .5-.2.5-.5V7c0-.3-.2-.5-.5-.5h-.7c-.3 0-.5.2-.5.5v8.5L9.1 6.3C8.9 6 8.6 6 8.3 6H7.2c-.3 0-.5.2-.5.5z" fill={isDarkMode ? '#FFF' : '#000'} />
        </svg>
      );
      
    case 'google_drive':
      return (
        <svg viewBox="0 0 48 48" width={size} height={size}>
          <path fill="#FFC107" d="M17.2 9.8L3.2 34l7 12 14-24.2z" />
          <path fill="#00F" d="M30.8 9.8l-14 24.2h28l7-12.1z" fillOpacity="0.85" />
          <path fill="#4CAF50" d="M17.2 9.8h27.6l-7 12H24.2z" />
        </svg>
      );
      
    case 'onedrive':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size}>
          <path d="M19.5 11.5c-.2 0-.3 0-.5.1C18.4 9.1 16.2 7.5 13.5 7.5c-2.3 0-4.3 1.2-5.4 3.1C7.6 10.2 7 10 6.5 10 4 10 2 12 2 14.5S4 19 6.5 19H19.5c2.5 0 4.5-2 4.5-4.5s-2-4.5-4.5-4.5z" fill="#0078D4" />
          <path d="M13.5 10c1.2 0 2.3.5 3.1 1.4-1.2.2-2.2 1-2.7 2.1-.5-.2-1-.3-1.6-.3-1.8 0-3.3 1.2-3.8 2.8H6.5C4.8 16 3.5 14.7 3.5 13S4.8 10 6.5 10c.3 0 .7.1 1 .2.7-1.8 2.4-3.2 4.5-3.2s3.8 1.4 4.5 3.2c-.8-.1-1.6-.2-2.5-.2-1.7 0-3.2.7-4.2 1.8.8-1.2 2.2-2 3.7-2z" fill="#FFF" opacity="0.3" />
        </svg>
      );
      
    case 'airtable':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#18BFFF" />
          <path d="M2 17l10 5v-9.5L2 7.5V17z" fill="#FFB800" />
          <path d="M22 17l-10 5v-9.5l10-5V17z" fill="#FF2D55" />
        </svg>
      );
      
    case 'jira':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#0052CC" />
          <path d="M11.5 6.5l3.5 3.5-3.5 3.5h3.5l3.5-3.5-3.5-3.5h-3.5zm-5 5l3.5 3.5-3.5 3.5H10l3.5-3.5-3.5-3.5H6.5z" fill="#FFFFFF" />
        </svg>
      );
      
    case 'linear':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#121212" />
          <circle cx="12" cy="12" r="6" stroke="#F3F4F6" strokeWidth="2" />
          <path d="M12 6v6l4.24 4.24" stroke="#F3F4F6" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
      
    case 'todoist':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#E44332" />
          <path d="M7 12l3.5 3.5L17 9.5M7.5 7.5L10 10l5-5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
      
    case 'exa':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#FF6B00" />
          <path d="M12 5v14M5 12h14M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
      
    case 'firecrawl':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#DC2626" />
          <path d="M8.5 16.5C7.5 15.5 7 14 7 12.5c0-2.8 2.2-5 5-5s5 2.2 5 5c0 1.5-.5 3-1.5 4M12 9.5v5M9.5 12h5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M12 17.5c.8-1.5 1.5-3.5 1.5-5.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
      
    case 'hubspot':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#FF7A59" />
          <circle cx="12" cy="12" r="4" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="12" cy="6.5" r="1.5" fill="#FFFFFF" />
          <circle cx="6.5" cy="12" r="1.5" fill="#FFFFFF" />
          <line x1="12" y1="8" x2="12" y2="10" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="8" y1="12" x2="10" y2="12" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );
      
    case 'intercom':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#0057FF" />
          <path d="M12 17.5c3.038 0 5.5-2.015 5.5-4.5s-2.462-4.5-5.5-4.5-5.5 2.015-5.5 4.5 2.462 4.5 5.5 4.5z" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="10" cy="12" r="1" fill="#FFFFFF" />
          <circle cx="14" cy="12" r="1" fill="#FFFFFF" />
          <path d="M10.5 14.5c.5.5 1 .7 1.5.7s1-.2 1.5-.7" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
      
    case 'zendesk':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#03363D" />
          <path d="M6 8l6-4 6 4v8l-6 4-6-4V8z" fill="#02B887" />
          <path d="M12 4v16M6 8h12M6 16h12" stroke="#03363D" strokeWidth="1.5" />
        </svg>
      );
      
    case 'typeform':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#000000" />
          <path d="M12 7c-2.761 0-5 2.239-5 5s2.239 5 5 5 5-2.239 5-5-2.239-5-5-5zm0 1.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z" fill="#FFFFFF" />
        </svg>
      );
      
    case 'tally':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#000000" />
          <path d="M8 8l8 8M16 8l-8 8" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2" fill="#FF5C00" />
        </svg>
      );
      
    case 'grafana':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#F47A20" />
          <path d="M12 6.5C8.96 6.5 6.5 8.96 6.5 12S8.96 17.5 12 17.5s5.5-2.46 5.5-5.5S15.04 6.5 12 6.5zm0 8.5a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" fill="#FFFFFF" />
          <path d="M12 9v3l2.5 1.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
      
    case 'pagerduty':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#06AC38" />
          <path d="M7 7h5c2.2 0 4 1.8 4 4s-1.8 4-4 4H9v2H7V7zm2 2v4h3c1.1 0 2-.9 2-2s-.9-2-2-2H9z" fill="#FFFFFF" />
        </svg>
      );
      
    case 'posthog':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#191919" />
          <path d="M12 6.5c-3.038 0-5.5 2.462-5.5 5.5s2.462 5.5 5.5 5.5c1.464 0 2.8-.573 3.791-1.503l-1.077-1.077A3.957 3.957 0 0 1 12 15.5a3.5 3.5 0 1 1 3.5-3.5H12V11h5v1c0 3.038-2.462 5.5-5.5 5.5z" fill="#F4E0A5" />
        </svg>
      );
      
    case 'amplitude':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#0D102B" />
          <path d="M7 16V8h2v8H7zm4-12v12h2V4h-2zm4 16v-8h2v8h-2z" fill="#5F6DFB" />
          <circle cx="12" cy="4" r="1" fill="#FF5E62" />
        </svg>
      );
      
    case 'github':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#181717" />
          <path fillRule="evenodd" clipRule="evenodd" d="M12 5C8.134 5 5 8.134 5 12c0 3.093 2.006 5.716 4.787 6.64.35.066.478-.152.478-.338v-1.18c-1.947.424-2.357-.94-2.357-.94-.319-.81-.778-1.025-.778-1.025-.635-.434.048-.426.048-.426.703.05 1.072.722 1.072.722.624 1.07 1.638.76 2.037.58.063-.45.244-.76.443-.935-1.554-.176-3.187-.777-3.187-3.458 0-.764.272-1.39.72-1.877-.072-.177-.312-.888.069-1.85 0 0 .587-.188 1.925.717A6.685 6.685 0 0 1 12 8.765c.594.003 1.194.08 1.753.235 1.337-.905 1.922-.717 1.922-.717.382.962.143 1.673.07 1.85.449.488.72 1.113.72 1.877 0 2.688-1.637 3.28-3.195 3.453.251.216.475.642.475 1.294v1.921c0 .188.127.408.483.338C16.996 17.712 19 15.091 19 12c0-3.866-3.134-7-7-7z" fill="#FFFFFF" />
        </svg>
      );
      
    case 'resend':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#000000" />
          <path d="M5.5 7.5L12 12l6.5-4.5M6 6h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
      
    case 'stripe':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#635BFF" />
          <path d="M12.923 8.358c0-.987-.79-1.423-2.127-1.423-1.638 0-3.056.666-3.056.666v1.95s1.258-.616 2.455-.616c.547 0 .848.156.848.514 0 .878-3.791.684-3.791 3.517 0 1.933 1.542 2.766 3.125 2.766 1.488 0 2.546-.612 2.546-.612v1.95s-1.127.562-2.316.562c-1.854 0-3.355-.912-3.355-2.766 0-1.854 1.5-2.766 3.355-2.766 1.189 0 2.316.562 2.316.562v-3.8z" fill="#FFFFFF" />
        </svg>
      );
      
    case 'razorpay':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#0B72E7" />
          <path d="M7 17l8-10h-6l-2 10zm4 0l6-7.5h-5.5L9.5 17H11z" fill="#FFFFFF" />
        </svg>
      );
      
    case 'bluesky':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#0085FF" />
          <path d="M12 9.5c.8-1.5 2.5-3.5 4.5-3.5 2 0 3.5 1.5 3.5 3.5 0 2.7-3 5.5-8 8.5-5-3-8-5.8-8-8.5 0-2 1.5-3.5 3.5-3.5 2 0 3.7 2 4.5 3.5z" fill="#FFFFFF" />
        </svg>
      );
      
    case 'fireflies':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
          <rect width="24" height="24" rx="6" fill="#7C3AED" />
          <path d="M12 7l1.2 3.5L16.7 12l-3.5 1.2L12 16.7l-1.2-3.5L7.3 12l3.5-1.2L12 7z" fill="#FFFFFF" />
          <circle cx="9" cy="12" r="1.5" fill="#FFE2E2" opacity="0.8" />
          <circle cx="15" cy="12" r="1.5" fill="#FFFBE2" opacity="0.8" />
        </svg>
      );
      
    default:
      return <Globe size={size} className={isDarkMode ? 'text-gray-400' : 'text-gray-600'} />;
  }
};

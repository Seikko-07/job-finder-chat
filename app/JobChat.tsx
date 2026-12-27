'use client';

// The chat. It runs in the browser because the answers use the visitor's own AI account.

import { useState } from 'react';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatInline, AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import { SUGGESTIONS, SYSTEM } from '../lib/prompt.ts';

export function JobChat() {
  const [client] = useState(() => new AiConnect({ siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY }));
  return (
    <AiConnectProvider client={client} locale="en">
      <AiChatInline
        mcp="/api/mcp"
        system={SYSTEM}
        title="Ask for a job"
        intro="What work do you do, and where do you live?"
        placeholder="Junior React jobs from Ghana"
        suggestions={SUGGESTIONS}
        toolLabels={{ search_jobs: 'Searching the job boards' }}
        guards={{ scope: 'Finding remote jobs', allowedLinkHosts: ['remotive.com', 'himalayas.app'] }}
        credit
      />
    </AiConnectProvider>
  );
}

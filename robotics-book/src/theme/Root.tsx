import React from 'react';
import type {ReactNode} from 'react';
import AuthProvider from '@site/src/components/AuthProvider';
import ChatbotWidget from '@site/src/components/ChatbotWidget';

export default function Root({children}: {children: ReactNode}): JSX.Element {
  return (
    <AuthProvider>
      <>
        {children}
        <ChatbotWidget />
      </>
    </AuthProvider>
  );
}

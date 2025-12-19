import React from 'react';
import DocLayout from '@theme-original/DocLayout';
import type DocLayoutType from '@theme/DocLayout';
import type { WrapperProps } from '@docusaurus/types';
import { ProtectedDocsLayout } from '@site/src/components/ProtectedDocsLayout';

type Props = WrapperProps<typeof DocLayoutType>;

export default function DocLayoutWrapper(props: Props): JSX.Element {
  return (
    <ProtectedDocsLayout>
      <DocLayout {...props} />
    </ProtectedDocsLayout>
  );
}

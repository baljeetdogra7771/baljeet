import React from 'react';
import { GroundingMetadata } from '../types';
import { GlobeIcon } from '../utils/icons';

interface GroundingSourcesProps {
  metadata?: GroundingMetadata;
}

export const GroundingSources: React.FC<GroundingSourcesProps> = ({ metadata }) => {
  if (!metadata || !metadata.groundingChunks || metadata.groundingChunks.length === 0) {
    return null;
  }

  // Filter unique URLs to avoid duplicates in display
  const uniqueSources = Array.from(
    new Map(
      metadata.groundingChunks
        .filter(c => c.web?.uri && c.web?.title)
        .map(c => [c.web!.uri, c.web!] as [string, { uri: string; title: string }])
    ).values()
  );

  if (uniqueSources.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-slate-800">
      <div className="flex items-center gap-2 mb-3 text-slate-400 text-sm font-medium">
        <GlobeIcon className="w-4 h-4" />
        <span>Sources & Citations</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {uniqueSources.map((source, idx) => (
          <a
            key={idx}
            href={source.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors truncate max-w-[200px]"
            title={source.title}
          >
            <span className="truncate">{source.title}</span>
          </a>
        ))}
      </div>
    </div>
  );
};
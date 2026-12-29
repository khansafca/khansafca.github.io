import { Download } from 'lucide-react';
import { ui } from '../content/portfolio';
import { cv } from '../lib/assets';
import { Script, Slip, Typed } from './parts';

export function DownloadCv() {
  if (!cv) return null;
  return (
    <div className="flex flex-col items-start gap-10">
      <Script>{ui.downloadCv}</Script>
      <Slip turn={-0.8} className="@2xl:p-10">
        <Typed>{cv.label}</Typed>
        <a href={cv.url} download className="mt-6 inline-flex min-h-12 items-center gap-3 bg-wine px-6 font-ui text-lg font-medium text-kraft hover:bg-cocoa">
          <Download size={20} aria-hidden />{ui.downloadCv}
        </a>
      </Slip>
    </div>
  );
}

import WorksheetMaker from './WorksheetMaker';

export const metadata = {
  title: 'Worksheet Maker & Local PDF Vault',
  description: 'Build custom QMS/QQ/MS worksheets locally in your browser from PDFs you own. Zero uploads.',
  robots: { index: false, follow: false },
};

export default function WorksheetMakerPage() {
  return <WorksheetMaker />;
}

import './globals.css';

export const metadata = {
  title: 'ActionPoint: meeting notes to action items',
  description: 'Paste messy meeting notes and get a clear list of who does what by when.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">Skip to main content</a>
        {children}
      </body>
    </html>
  );
}

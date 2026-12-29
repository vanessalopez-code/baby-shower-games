import BottomNav from './BottomNav';

export default function PlayerLayout({ children }) {
  return (
    <>
      <div className="pb-20">{children}</div>
      <BottomNav />
    </>
  );
}

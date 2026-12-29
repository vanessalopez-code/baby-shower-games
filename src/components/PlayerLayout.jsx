import AppHeader from './AppHeader';
import BottomNav from './BottomNav';

export default function PlayerLayout({ children }) {
  return (
    <>
      <AppHeader />
      <div className="pb-20">{children}</div>
      <BottomNav />
    </>
  );
}

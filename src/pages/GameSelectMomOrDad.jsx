import GameSelectRedirect from '../components/GameSelectRedirect';
import { MomOrDadIcon } from '../components/Icons';

export default function GameSelectMomOrDad() {
  return <GameSelectRedirect gameType="mom-or-dad" title="Mommy or Daddy?" route="/game/mom-or-dad" Icon={MomOrDadIcon} />;
}

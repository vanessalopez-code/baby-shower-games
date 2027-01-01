import GameSelectRedirect from '../components/GameSelectRedirect';
import { MomOrDadIcon } from '../components/Icons';

export default function GameSelectMomOrDad() {
  return <GameSelectRedirect gameType="mom-or-dad" title="Guess Which Parent" route="/game/mom-or-dad" Icon={MomOrDadIcon} />;
}

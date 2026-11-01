import { PetRescueGame } from '../components/PetRescueGame/PetRescueGame';
export function PetRescueScreen({ playerId, onBack }: { playerId: string; onBack: () => void }) {
  return <PetRescueGame key={playerId} playerId={playerId} petName="Deedee" onBack={onBack} />;
}

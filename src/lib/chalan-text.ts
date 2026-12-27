export function formatDestination(chalan: {
  destination: string;
  destinationDetails: string | null;
}) {
  return [chalan.destinationDetails, chalan.destination].filter(Boolean).join(", ");
}

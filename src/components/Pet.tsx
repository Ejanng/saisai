// The streak pet waving hello. The picture is public/christmas/pet.svg.
export default function Pet({ greeting }: { greeting: string }) {
  return (
    <div className="pet">
      <div className="pet-bubble">{greeting}</div>
      <img className="pet-svg" src="/christmas/pet.svg" alt="A cute pet waving" />
    </div>
  );
}

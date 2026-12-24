// The streak pet waving hello. The picture is public/christmas/pet.png.
export default function Pet({ greeting }: { greeting: string }) {
  return (
    <div className="pet">
      <div className="pet-bubble">{greeting}</div>
      <img className="pet-svg" src="/christmas/pet.png" alt="A cute pet waving" />
    </div>
  );
}

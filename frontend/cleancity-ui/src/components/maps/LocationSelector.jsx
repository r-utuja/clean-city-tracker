export default function LocationSelector({ locationId, onChange }) {
  return (
    <label>Location ID
      <input type="number" min="1" value={locationId} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

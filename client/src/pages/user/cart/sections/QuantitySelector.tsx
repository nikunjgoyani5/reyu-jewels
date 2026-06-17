type Props = {
  quantity: number;
  onChange: (qty: number) => void;
};

export default function QuantitySelector({ quantity, onChange }: Props) {
  const decrease = () => {
    if (quantity > 1) onChange(quantity - 1);
  };

  const increase = () => {
    onChange(quantity + 1);
  };

  return (
    <div className="flex items-center border rounded-md w-fit">

      <button
        onClick={decrease}
        className="px-3 py-1 text-lg cursor-pointer"
      >
        −
      </button>

      <span className="px-4">{quantity}</span>

      <button
        onClick={increase}
        className="px-3 py-1 text-lg cursor-pointer"
      >
        +
      </button>

    </div>
  );
}
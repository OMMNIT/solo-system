type BadgeProps = {
  children: React.ReactNode;
};

export default function Badge({
  children,
}: BadgeProps) {
  return (
    <div
      className="
      inline-flex
      items-center
      gap-2
      rounded-full
      border
      border-purple-500/30
      bg-purple-500/10
      px-4
      py-2
      text-sm
      font-medium
      text-purple-200
      backdrop-blur-xl
      "
    >
      {children}
    </div>
  );
}
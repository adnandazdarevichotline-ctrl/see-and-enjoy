export default function CodeView({ content = "", maxHeightClass = "max-h-[60vh]" }) {
  const lines = content.split("\n");

  return (
    <div className={`flex ${maxHeightClass} overflow-auto bg-[#0B0F19] font-mono text-[12px] leading-[1.65]`}>
      <div className="select-none border-r border-[#1F2937] px-2.5 py-3 text-right text-[#374151]">
        {lines.map((_, index) => (
          <div key={index}>{index + 1}</div>
        ))}
      </div>
      <pre className="flex-1 overflow-x-auto px-3 py-3 text-slate-300">
        <code>{content || "// empty file"}</code>
      </pre>
    </div>
  );
}
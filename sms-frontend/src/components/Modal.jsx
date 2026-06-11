export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[1000] animate-modal-fade" onClick={onClose}>
      <div className="bg-card rounded-[14px] w-[520px] max-w-[92vw] max-h-[85vh] overflow-y-auto shadow-xl animate-modal-slide" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h3 className="text-[1.1rem] font-bold text-text">{title}</h3>
          <button className="w-8 h-8 border-none bg-muted rounded-full text-[1.2rem] cursor-pointer flex items-center justify-center text-text-secondary hover:bg-danger-bg hover:text-danger transition-all duration-200" onClick={onClose}>&times;</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

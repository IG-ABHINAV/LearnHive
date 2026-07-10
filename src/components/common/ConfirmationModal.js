import IconBtn from "./IconBtn";

export default function ConfirmationModal({ modalData }) {
  return (
    <div className="fixed inset-0 z-[1000] grid place-items-center overflow-auto bg-ink/30 p-4 backdrop-blur-[2px]">
      <div className="w-11/12 max-w-[380px] rounded-3xl border border-line bg-surface p-7 shadow-lift">
        <p className="text-2xl font-semibold text-ink">{modalData?.text1}</p>
        <p className="mt-3 mb-6 leading-6 text-ink-soft">
          {modalData?.text2}
        </p>
        <div className="flex items-center gap-3">
          <IconBtn onclick={modalData?.btn1Handler} text={modalData?.btn1Text} />
          <button
            className="btn border border-line bg-surface text-ink hover:bg-surface-warm"
            onClick={modalData?.btn2Handler}
          >
            {modalData?.btn2Text}
          </button>
        </div>
      </div>
    </div>
  );
}

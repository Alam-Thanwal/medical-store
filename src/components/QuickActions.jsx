import { Pill, Receipt, BookOpen, AlertTriangle } from "lucide-react";

function QuickActions() {
  return (
    <div className="quick-actions">
      <button className="quick-action">
        <Pill size={21} />
        <span>Add Medicine</span>
      </button>

      <button className="quick-action">
        <Receipt size={21} />
        <span>New Bill</span>
      </button>

      <button className="quick-action">
        <BookOpen size={21} />
        <span>Pending Udhaar</span>
      </button>

      <button className="quick-action">
        <AlertTriangle size={21} />
        <span>Expiry Alerts</span>
      </button>
    </div>
  );
}

export default QuickActions;
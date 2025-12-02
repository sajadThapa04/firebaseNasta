// components/UI/FormWrapper.jsx
import React from "react";
import Card from "./Card";
function FormWrapper({ title, subtitle, children, onSubmit, className = "" }) {
  return (
    <div className={`max-w-md mx-auto ${className}`}>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{title}</h1>
        {subtitle && <p className="text-gray-600">{subtitle}</p>}
      </div>

      <Card>
        <Card.Body>
          <form onSubmit={onSubmit} className="space-y-4">
            {children}
          </form>
        </Card.Body>
      </Card>
    </div>
  );
}

export default FormWrapper;

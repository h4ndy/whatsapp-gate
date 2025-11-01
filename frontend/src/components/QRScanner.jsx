function QRScanner({ qrCode }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
        <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
        </svg>
        QR Scanner
      </h2>

      {qrCode ? (
        <div className="text-center">
          <div className="inline-block p-4 bg-white rounded-lg border-2 border-gray-200">
            <img 
              src={qrCode.qrCode} 
              alt="QR Code" 
              className="w-64 h-64 mx-auto"
            />
          </div>
          <p className="mt-4 text-sm text-gray-600">Device ID: <span className="font-semibold">{qrCode.deviceId}</span></p>
          <p className="mt-2 text-xs text-gray-500">Scan this QR code with WhatsApp to connect</p>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-800">
              <strong>How to scan:</strong> Open WhatsApp → Settings → Linked Devices → Link a Device
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="inline-block p-6 bg-gray-100 rounded-full mb-4">
            <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          </div>
          <p className="text-gray-600 font-medium">No QR Code Available</p>
          <p className="text-sm text-gray-500 mt-2">Start a new device connection to generate a QR code</p>
        </div>
      )}
    </div>
  );
}

export default QRScanner;

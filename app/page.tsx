"use client";

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useState } from "react"

interface Device {
  id: string;
  deviceId: string;
  expireAt: string;
}

export default function Home() {
  const [devices, setDevices] = useState<Device[]>([
    { id: '1', deviceId: '', expireAt: '' }
  ]);
  const [output, setOutput] = useState<string>('');

  const addDevice = () => {
    const newDevice: Device = {
      id: Date.now().toString(),
      deviceId: '',
      expireAt: ''
    };
    setDevices([...devices, newDevice]);
  };

  const removeDevice = (id: string) => {
    if (devices.length > 1) {
      setDevices(devices.filter(device => device.id !== id));
    }
  };

  const updateDevice = (id: string, field: 'deviceId' | 'expireAt', value: string) => {
    setDevices(devices.map(device =>
      device.id === id ? { ...device, [field]: value } : device
    ));
  };

  const generateOutput = () => {
    const validDevices = devices.filter(device => device.deviceId && device.expireAt);

    if (validDevices.length === 0) {
      setOutput('Please fill in at least one device with both Device ID and Expire Date.');
      return;
    }

    const commands = validDevices.map(device => {
      const isoDate = new Date(device.expireAt).toISOString();
      return `db.getCollection('blacklist_device').insertOne(
  {
    "deviceId": "${device.deviceId}",
    "isBlocked": true,
    "expireAt": ISODate("${isoDate}")
  }
);`;
    });

    const finalOutput = `use('mfaf-mdm');

${commands.join('\n\n')}`;

    setOutput(finalOutput);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    alert('Commands copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-zinc-800 dark:text-zinc-100 mb-8">
          Device Blacklist Manager
        </h1>

        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold text-zinc-700 dark:text-zinc-200 mb-4">
            Add Devices
          </h2>

          <div className="space-y-4">
            {devices.map((device, index) => (
              <div key={device.id} className="flex gap-4 items-end">
                <div className="flex-1">
                  <label htmlFor={`deviceId-${device.id}`} className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Device ID {index + 1}
                  </label>
                  <Input
                    id={`deviceId-${device.id}`}
                    placeholder="14DB033A-11D9-4A4A-9CF4-8ACA433CA6D6"
                    value={device.deviceId}
                    onChange={(e) => updateDevice(device.id, 'deviceId', e.target.value)}
                    className="w-full"
                  />
                </div>

                <div className="flex-1">
                  <label htmlFor={`expireAt-${device.id}`} className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Expire Date & Time
                  </label>
                  <Input
                    id={`expireAt-${device.id}`}
                    type="datetime-local"
                    value={device.expireAt}
                    onChange={(e) => updateDevice(device.id, 'expireAt', e.target.value)}
                    className="w-full"
                  />
                </div>

                <Button
                  onClick={() => removeDevice(device.id)}
                  variant="destructive"
                  disabled={devices.length === 1}
                  className="mb-0"
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-4">
            <Button onClick={addDevice} variant="outline">
              Add Another Device
            </Button>
            <Button onClick={generateOutput} className="bg-blue-600 hover:bg-blue-700">
              Generate MongoDB Commands
            </Button>
          </div>
        </div>

        {output && (
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold text-zinc-700 dark:text-zinc-200">
                Generated Commands
              </h2>
              <Button onClick={copyToClipboard} variant="outline">
                Copy to Clipboard
              </Button>
            </div>

            <pre className="bg-zinc-100 dark:bg-zinc-800 p-4 rounded-md overflow-x-auto text-sm">
              <code className="text-zinc-800 dark:text-zinc-200">
                {output}
              </code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

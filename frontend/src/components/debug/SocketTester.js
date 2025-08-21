import React, { useEffect } from 'react';
import { useSocket } from '../../contexts/SocketContext';
import { toast } from 'react-hot-toast';

const SocketTester = () => {
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    if (socket) {
      console.log('SocketTester: Socket instance available');
      
      // Connection status
      console.log('SocketTester: Connection status:', isConnected ? 'Connected' : 'Disconnected');
      
      // Connection established
      const onConnect = () => {
        console.log('SocketTester: Connected to WebSocket server');
        toast.success('Connected to WebSocket server');
      };
      
      // Connection error
      const onConnectError = (error) => {
        console.error('SocketTester: Connection Error:', error);
        toast.error(`WebSocket Error: ${error.message}`);
      };
      
      // Disconnected
      const onDisconnect = (reason) => {
        console.log('SocketTester: Disconnected from WebSocket server:', reason);
        toast.warning(`Disconnected: ${reason}`);
      };
      
      // Test response from server
      const onTestResponse = (data) => {
        console.log('SocketTester: Received test response:', data);
        toast.success(`Server response: ${data.message}`);
      };

      // Setup event listeners
      socket.on('connect', onConnect);
      socket.on('connect_error', onConnectError);
      socket.on('disconnect', onDisconnect);
      socket.on('test-response', onTestResponse);

      // Clean up
      return () => {
        socket.off('connect', onConnect);
        socket.off('connect_error', onConnectError);
        socket.off('disconnect', onDisconnect);
        socket.off('test-response', onTestResponse);
      };
    }
  }, [socket, isConnected]);

  const sendTestMessage = () => {
    if (socket && isConnected) {
      console.log('Sending test message...');
      socket.emit('test', { message: 'Hello from client', timestamp: new Date().toISOString() });
      toast.success('Test message sent');
    } else {
      console.error('Cannot send test message: Socket not connected');
      toast.error('Cannot send test message: Socket not connected');
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg border border-gray-200 z-50">
      <div className="flex items-center space-x-2 mb-2">
        <div 
          className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}
          title={isConnected ? 'Connected' : 'Disconnected'}
        />
        <span className="text-sm font-medium">
          WebSocket: {isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>
      <button
        onClick={sendTestMessage}
        disabled={!isConnected}
        className={`px-3 py-1 text-sm rounded ${
          isConnected 
            ? 'bg-blue-500 hover:bg-blue-600 text-white' 
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        Send Test
      </button>
    </div>
  );
};

export default SocketTester;

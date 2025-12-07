import { useWalletConnection } from '@solana/react-hooks';
import { useEffect } from 'react';

const WalletConnectors = () => {
    const { connect, connected, connectors, wallet, disconnect, } = useWalletConnection();
    const walletAddress = wallet?.account?.address;


    return (
        <>
            {!connected ? (
                // Show connect buttons
                connectors.map(c => (
                    <button key={c.id} onClick={() => connect(c.id)}>
                        Connect {c.name}
                    </button>
                ))
            ) : (
                // Show connected state
                <div>
                    <p>Connected: {walletAddress?.toString()}</p>
                    <button onClick={disconnect}>Disconnect</button>
                </div>
            )}
        </>
    )
}

export default WalletConnectors
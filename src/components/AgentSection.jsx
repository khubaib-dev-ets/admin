import React, { useState } from "react";
import AgentManagement from "./AgentManagement";
import AgentDetailed from "./AgentDetailed";

export default function AgentSection() {
    const [selectedAgent, setSelectedAgent] = useState(null);

    if (selectedAgent) {
        return (
            <AgentDetailed
                agent={selectedAgent}
                onBack={() => setSelectedAgent(null)}
            />
        );
    }

    return (
        <AgentManagement
            onViewAgent={(agent) => setSelectedAgent(agent)}
        />
    );
}

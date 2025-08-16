// Test script to verify constellation data loading
console.log("🧪 Testing Constellation Data Loading...");

// Test loading symbolic data
Promise.all([
    fetch("symbolic_nodes.json").then(r => r.json()),
    fetch("symbolic_edges.json").then(r => r.json()),
    fetch("symbolic_shadow_nodes.json").then(r => r.json())
]).then(([nodes, links, shadows]) => {
    console.log("✅ Data loaded successfully:");
    console.log(`   📊 Nodes: ${nodes.length}`);
    console.log(`   🔗 Links: ${links.length}`);
    console.log(`   🌑 Shadows: ${shadows.length}`);
    
    // Test a few sample nodes
    console.log("📋 Sample nodes:");
    nodes.slice(0, 3).forEach(node => {
        console.log(`   - ${node.id} (${node.symbolic_layer})`);
    });
    
    // Test shadow nodes
    console.log("🌑 Sample shadow nodes:");
    shadows.slice(0, 3).forEach(shadow => {
        console.log(`   - ${shadow.id}`);
    });
    
    console.log("✅ Constellation data test complete!");
}).catch(error => {
    console.error("❌ Error loading constellation data:", error);
}); 
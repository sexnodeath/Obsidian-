const fs = require('fs');

const shards = [
    { id: 1, angle: 0, scale: 1.2, offset: -50 },
    { id: 2, angle: 50, scale: 0.85, offset: -30 },
    { id: 3, angle: 110, scale: 1.0, offset: -40 },
    { id: 4, angle: 165, scale: 1.1, offset: -60 },
    { id: 5, angle: 230, scale: 0.7, offset: -20 },
    { id: 6, angle: 295, scale: 1.3, offset: -65 },
];

let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <!-- Dark App Icon Background -->
    <rect width="512" height="512" fill="#050505" rx="112"/>
    
    <g transform="translate(256, 256)">
`;

shards.forEach(s => {
    // The center of rotation is at the bottom of the shard. 
    // width=70, height=190. bottom center is (35, 190) within the shard boundaries.
    svgContent += `
        <!-- Shard ${s.id} -->
        <g transform="rotate(${s.angle}) scale(${s.scale}) translate(0, ${s.offset})">
            <!-- Center the shard so bottom-center is at (0,0) -->
            <g transform="translate(-35, -190)">
                <!-- Back core (shadow) -->
                <polygon points="35,0 70,114 35,190 0,114" fill="#000000"/>
                
                <!-- Left facet (light) -->
                <!-- Gradient simulation: using a flat color base for vector icon -->
                <polygon points="35,0 35,190 0,114" fill="#2a2a2a"/>
                
                <!-- Right facet (dark) -->
                <polygon points="35,0 70,114 35,190" fill="#101010"/>
                
                <!-- Spine highlight -->
                <polygon points="34.4,0 35.6,0 35.6,190 34.4,190" fill="#ffffff" opacity="0.3"/>
                
                <!-- Outer Edge highlight Left -->
                <polygon points="0,114 1.4,110.2 35,0 35,3.8 1.4,114" fill="#ffffff" opacity="0.1"/>
            </g>
        </g>
    `;
});

svgContent += `
    </g>
</svg>`;

fs.writeFileSync('./public/icon.svg', svgContent);
fs.unlinkSync('./public/logo.png');
fs.unlinkSync('./public/apple-touch-icon.png');
fs.unlinkSync('./public/pwa-192x192.png');
fs.unlinkSync('./public/pwa-512x512.png');

console.log('SVG generated at public/icon.svg and old PNGs removed.');

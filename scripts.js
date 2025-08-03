// SVG Generator Functions
let svgElement = null;

// Initialize the SVG canvas
function initCanvas() {
    const width = window.innerWidth - 50;
    const height = window.innerHeight - 50;
    
    // Set dark background for synthwave effect
    document.body.style.backgroundColor = '#00061cff';
    
    // Create SVG element
    svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgElement.setAttribute('width', width);
    svgElement.setAttribute('height', height);
    svgElement.setAttribute('id', 'svgCanvas');
    svgElement.setAttribute('viewBox', `0 0 3000 ${height}`);
    svgElement.style.backgroundColor = '#00061cff';
    
    // Clear and add SVG to display
    document.body.appendChild(svgElement);
}

function createLayer(layerY, maxVariationX, maxVariationY, pointCount, layerCount, width, xPos, yPos) {
    layerPoints = [];

    spacing = width / pointCount;

    for (let i = 0; i < pointCount; i++) {
        let baseX = i * spacing; // Base position without random variation
        let x = baseX + spacing * (Math.random() * maxVariationX - maxVariationX / 2) + xPos;
        if (x < xPos) {
            x = xPos + (Math.random() * maxVariationX/2);
        }
        let y = layerY + (Math.random() * maxVariationY - maxVariationY / 2) + yPos;
        layerPoints.push({ x, y });
    }

    return layerPoints;
}

function createPoints(layerCount, pointyness, width, height, x, y) {
    points = [];
    
    // Calculate cumulative heights with decreasing spacing
    let cumulativeHeight = 0;
    const layerHeights = [];
    
    for (let i = 0; i < layerCount; i++) {
        // Decrease spacing as we go up - larger spacing at bottom, smaller at top
        const spacingFactor = (layerCount - i) / layerCount; // 1.0 at top, approaches 0 at bottom
        const layerHeight = (height / layerCount) * spacingFactor * 2; // Adjust multiplier as needed
        layerHeights.push(layerHeight);
        cumulativeHeight += layerHeight;
    }
    
    // Normalize to fit within total height
    const scale = height / cumulativeHeight;
    let currentY = 0;
    
    for (let i = 0; i < layerCount; i++) {
        const layerY = currentY;
        const maxVariationY = Math.min(pointyness * (height / layerCount) * (layerCount - i-1), height/layerCount-1);
        const maxVariationX = 0.5;
        const pointCount = i + 1; // Start with 1 point, increase each layer
        const layerPoints = createLayer(layerY, maxVariationX, maxVariationY, pointCount, layerCount, width, x, y);
        points.push(layerPoints);
        
        // Move to next layer position
        currentY += layerHeights[i] * scale;
    }
    
    return points;
}

function createMountainHalf(layerCount, chaosFactor, size, x, y, flip = false, isTall, heightAdjust=1.0, colorGradient, lineColor, startRgb, endRgb) {
    const width = size;
    const height = size * heightAdjust * (isTall ? 1.2 : 1.0);
    if (isTall) {
        y -= size * heightAdjust * 0.2;
    }
    y -= heightAdjust - 1.0
    points = createPoints(layerCount, chaosFactor, width, height, 0, y); // Start at 0 for easier flipping
    
    // Apply flipping and positioning
    if (flip) {
        // Flip horizontally and position
        points = points.map(layer => 
            layer.map(point => ({
                x: x + width - point.x, // Flip x coordinate
                y: point.y
            }))
        );
    } else {
        // Just add the x offset
        points = points.map(layer => 
            layer.map(point => ({
                x: point.x + x,
                y: point.y
            }))
        );
    }

    // draw the mountain with individual triangle fills
    for (let i = 0; i < points.length - 1; i++) {
        const layerPoints = points[i];
        const nextLayerPoints = points[i + 1];

        // Create triangular fills for each section
        for (let j = 0; j < Math.min(layerPoints.length, nextLayerPoints.length); j++) {
            const currentPoint = layerPoints[j];
            const nextLayerPoint1 = nextLayerPoints[Math.min(j, nextLayerPoints.length - 1)];
            const nextLayerPoint2 = nextLayerPoints[Math.min(j + 1, nextLayerPoints.length - 1)];
            
            // Create triangle path
            const trianglePath = `M ${currentPoint.x} ${currentPoint.y} L ${nextLayerPoint1.x} ${nextLayerPoint1.y} L ${nextLayerPoint2.x} ${nextLayerPoint2.y} Z`;
            
            // Calculate gradient factor based on layer (darker at bottom, lighter at top)
            const gradientFactor = 1 - (i / (points.length - 1));
            
            // Use RGB values for interpolation
            const r = Math.round(startRgb.r + (gradientFactor * (endRgb.r - startRgb.r)));
            const g = Math.round(startRgb.g + (gradientFactor * (endRgb.g - startRgb.g)));
            const b = Math.round(startRgb.b + (gradientFactor * (endRgb.b - startRgb.b)));
            
            const fillColor = `rgb(${r}, ${g}, ${b})`;
            
            // Create triangle element
            const triangle = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            triangle.setAttribute('d', trianglePath);
            triangle.setAttribute('fill', fillColor);
            
            svgElement.appendChild(triangle);
        }
        
        // Fill the missing triangles that share edges between adjacent points
        for (let j = 0; j < layerPoints.length - 1; j++) {
            if (j < nextLayerPoints.length) {
                const currentPoint1 = layerPoints[j];
                const currentPoint2 = layerPoints[j + 1];
                const nextLayerPoint = nextLayerPoints[Math.min(j + 1, nextLayerPoints.length - 1)];
                
                // Create the missing triangle
                const missingTrianglePath = `M ${currentPoint1.x} ${currentPoint1.y} L ${currentPoint2.x} ${currentPoint2.y} L ${nextLayerPoint.x} ${nextLayerPoint.y} Z`;
                
                // Calculate gradient factor
                const gradientFactor = 1 - (i / (points.length - 1));
                
                // Slightly offset the RGB values for alternating effect
                const rOffset = 10;
                const gOffset = 5;
                const bOffset = -5;
                let r = Math.round(startRgb.r + rOffset + (gradientFactor * (endRgb.r - startRgb.r)));
                let g = Math.round(startRgb.g + gOffset + (gradientFactor * (endRgb.g - startRgb.g)));
                let b = Math.round(startRgb.b + bOffset + (gradientFactor * (endRgb.b - startRgb.b)));
                
                // Clamp values to 0-255 range
                r = Math.max(0, Math.min(255, r));
                g = Math.max(0, Math.min(255, g));
                b = Math.max(0, Math.min(255, b));
                
                const fillColor = `rgb(${r}, ${g}, ${b})`;
                
                // Create triangle element
                const missingTriangle = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                missingTriangle.setAttribute('d', missingTrianglePath);
                missingTriangle.setAttribute('fill', fillColor);
                
                svgElement.appendChild(missingTriangle);
            }
        }

        // Draw the structural lines on top
        const maxLen = layerPoints.length;

        const pathData = layerPoints.slice(0, maxLen).map((point, index) => {
            const nextPoint = nextLayerPoints[Math.min(index, nextLayerPoints.length - 1)] || point;
            return `M ${point.x} ${point.y} L ${nextPoint.x} ${nextPoint.y}`;
        }).join(' ');

        const pathDataSecond = layerPoints.slice(0, maxLen).map((point, index) => {
            const nextPoint = nextLayerPoints[Math.min(index + 1, nextLayerPoints.length - 1)] || nextLayerPoints[nextLayerPoints.length - 1];
            return `M ${point.x} ${point.y} L ${nextPoint.x} ${nextPoint.y}`;
        }).join(' ');
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const pathSecond = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', pathData);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', lineColor); // Use custom line color
        path.setAttribute('stroke-width', '2');
        pathSecond.setAttribute('d', pathDataSecond);
        pathSecond.setAttribute('fill', 'none');
        pathSecond.setAttribute('stroke', lineColor); // Use custom line color
        pathSecond.setAttribute('stroke-width', '2');
        
        svgElement.appendChild(path);
        svgElement.appendChild(pathSecond);
    }

    // Draw horizontal lines
    for (let i = 0; i < points.length; i++) {
        const layerPoints = points[i];
        const maxLen = Math.min(layerPoints.length - 1, i);
        const pathDataHorizontal = layerPoints.slice(0, maxLen).map((point, index) => {
            const nextPoint = layerPoints[Math.min(maxLen, index + 1)];
            return `M ${point.x} ${point.y} L ${nextPoint.x} ${nextPoint.y}`;
        }).join(' ');
        

        const pathHorizontal = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        pathHorizontal.setAttribute('d', pathDataHorizontal);
        pathHorizontal.setAttribute('fill', 'none');
        pathHorizontal.setAttribute('stroke', lineColor); // Use custom line color
        pathHorizontal.setAttribute('stroke-width', '2');
        
        svgElement.appendChild(pathHorizontal);
    }

    return points.map(layer => layer[0]);
}

function createMountainFull(layerCount, chaosFactor, size, x, y, biasSide, heightAdjust, colorGradient = null, lineColor = '#00FFFF') {
    // Default synthwave gradient if none provided (hex values)
    if (!colorGradient) {
        colorGradient = {
            startColor: '#800080',    // Purple
            endColor: '#FF1493'       // Deep pink
        };
    }
    
    // Convert hex colors to RGB if needed
    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
    
    // Support both hex and RGB formats
    let startRgb, endRgb;
    if (colorGradient.startColor && colorGradient.endColor) {
        // Hex format
        startRgb = hexToRgb(colorGradient.startColor);
        endRgb = hexToRgb(colorGradient.endColor);
    } else {
        // Legacy RGB format
        startRgb = { r: colorGradient.startR, g: colorGradient.startG, b: colorGradient.startB };
        endRgb = { r: colorGradient.endR, g: colorGradient.endG, b: colorGradient.endB };
    }
    
    let isLeftTall = false;
    let isRightTall = false;
    if (biasSide === null) {
        // Randomly decide which side is tall
        isLeftTall = Math.random() < 0.5;
        isRightTall = !isLeftTall;
    } else if (biasSide === 'left') {
        isLeftTall = true;
    } else if (biasSide === 'right') {
        isRightTall = true;
    }

    //Left half (flipped)
    const pointsRight = createMountainHalf(layerCount, chaosFactor, size, x, y, true, isLeftTall, heightAdjust, colorGradient, lineColor, startRgb, endRgb);
    //Right half
    const pointsLeft = createMountainHalf(layerCount, chaosFactor, size, x + size + 20, y, false, isRightTall, heightAdjust, colorGradient, lineColor, startRgb, endRgb);

    // Fill triangles in the connector section
    for (let i = 0; i < pointsRight.length - 1; i++) {
        const rightPoint1 = pointsRight[i];
        const rightPoint2 = pointsRight[i + 1];
        const leftPoint1 = pointsLeft[Math.min(i, pointsLeft.length - 1)];
        const leftPoint2 = pointsLeft[Math.min(i + 1, pointsLeft.length - 1)];
        
        // Create first triangle
        const triangle1Path = `M ${rightPoint1.x} ${rightPoint1.y} L ${leftPoint1.x} ${leftPoint1.y} L ${rightPoint2.x} ${rightPoint2.y} Z`;
        
        // Create second triangle
        const triangle2Path = `M ${leftPoint1.x} ${leftPoint1.y} L ${leftPoint2.x} ${leftPoint2.y} L ${rightPoint2.x} ${rightPoint2.y} Z`;
        
        // Calculate gradient factor for middle section
        const gradientFactor = 1 - (i / (pointsRight.length - 1));
        
        // Connector triangle colors - use gradient with slight offset
        const rOffset = 15;
        const gOffset = 10;
        const bOffset = 5;
        let r = Math.round(startRgb.r + rOffset + (gradientFactor * (endRgb.r - startRgb.r)));
        let g = Math.round(startRgb.g + gOffset + (gradientFactor * (endRgb.g - startRgb.g)));
        let b = Math.round(startRgb.b + bOffset + (gradientFactor * (endRgb.b - startRgb.b)));
        
        // Clamp values to 0-255 range
        r = Math.max(0, Math.min(255, r));
        g = Math.max(0, Math.min(255, g));
        b = Math.max(0, Math.min(255, b));
        
        const fillColor = `rgb(${r}, ${g}, ${b})`;
        
        // Create first triangle element
        const triangle1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        triangle1.setAttribute('d', triangle1Path);
        triangle1.setAttribute('fill', fillColor);
        triangle1.setAttribute('stroke', lineColor);
        triangle1.setAttribute('stroke-width', '2');
        svgElement.appendChild(triangle1);
        
        // Create second triangle element
        const triangle2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        triangle2.setAttribute('d', triangle2Path);
        triangle2.setAttribute('fill', fillColor);
        triangle2.setAttribute('stroke', lineColor);
        triangle2.setAttribute('stroke-width', '2');
        svgElement.appendChild(triangle2);
    }

    //Connect halves
    const pathConnectorData = pointsRight.map((point, index) => {
        const nextPoint = pointsLeft[Math.min(index, pointsLeft.length-1)];
        return `M ${point.x} ${point.y} L ${nextPoint.x} ${nextPoint.y}`;
    }).join(' ');

    const pathConnector = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathConnector.setAttribute('d', pathConnectorData);
    pathConnector.setAttribute('fill', 'none');
    pathConnector.setAttribute('stroke', lineColor); // Use custom line color
    pathConnector.setAttribute('stroke-width', '2');
    svgElement.appendChild(pathConnector);

    //Second connection
    const pathConnectorSecondData = pointsLeft.map((point, index) => {
        const nextPoint = pointsRight[Math.min(index + 1, pointsRight.length - 1)];
        return `M ${point.x} ${point.y} L ${nextPoint.x} ${nextPoint.y}`;
    }).join(' ');

    const pathConnectorSecond = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathConnectorSecond.setAttribute('d', pathConnectorSecondData);
    pathConnectorSecond.setAttribute('fill', 'none');
    pathConnectorSecond.setAttribute('stroke', lineColor); // Use custom line color
    pathConnectorSecond.setAttribute('stroke-width', '2');
    svgElement.appendChild(pathConnectorSecond);

}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initCanvas();
    
    // Example with custom gradient using hex colors
    const gradientUno = {
        startColor: '#540054', 
        endColor: '#000000'
    };

    const gradientAlso = {
        startColor: '#80007a', 
        endColor: '#320136'
    };
    
    createMountainFull(6, 42, 350, 0, 400, 'left', 1.3, gradientUno, '#00FFFF');
    createMountainFull(6, 42, 350, 2350, 400, 'right', 1.3, gradientUno, '#00FFFF');
    createMountainFull(6, 42, 450, 500, 600, 'left', 0.6, gradientUno, '#00FFFF');
    createMountainFull(6, 42, 450, 1850, 600, 'right', 0.6, gradientUno, '#00FFFF');
    createMountainFull(4, 42, 800, -400, 700, 'left', 0.25, gradientAlso, '#00FFFF');
    createMountainFull(4, 42, 800, 1850, 700, 'right', 0.25, gradientAlso, '#00FFFF');
});
#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🧠 智能 Mermaid 转换工具 - 自动适配最佳尺寸');
console.log('='.repeat(50));

// 分析图表复杂度
function analyzeChartComplexity(mermaidCode) {
    const lines = mermaidCode.split('\n');
    let nodeCount = 0;
    let edgeCount = 0;
    let subgraphCount = 0;
    let maxDepth = 0;
    let currentDepth = 0;
    let textLength = 0;
    let maxTextLength = 0;
    
    lines.forEach(line => {
        const trimmed = line.trim();
        
        // 计算节点
        if (trimmed.includes('[') && trimmed.includes(']')) {
            nodeCount++;
            const text = trimmed.match(/\[(.*?)\]/)?.[1] || '';
            textLength += text.length;
            maxTextLength = Math.max(maxTextLength, text.length);
        }
        if (trimmed.includes('{') && trimmed.includes('}')) {
            nodeCount++;
            const text = trimmed.match(/\{(.*?)\}/)?.[1] || '';
            textLength += text.length;
            maxTextLength = Math.max(maxTextLength, text.length);
        }
        if (trimmed.includes('(') && trimmed.includes(')')) {
            nodeCount++;
            const text = trimmed.match(/\((.*?)\)/)?.[1] || '';
            textLength += text.length;
            maxTextLength = Math.max(maxTextLength, text.length);
        }
        
        // 计算边
        if (trimmed.includes('-->') || trimmed.includes('---') || trimmed.includes('==>')) {
            edgeCount++;
        }
        
        // 计算子图
        if (trimmed.startsWith('subgraph')) {
            subgraphCount++;
            currentDepth++;
            maxDepth = Math.max(maxDepth, currentDepth);
        }
        if (trimmed === 'end') {
            currentDepth--;
        }
    });
    
    // 综合复杂度计算
    const complexity = nodeCount + edgeCount * 0.5 + subgraphCount * 2 + (textLength / 100) + (maxTextLength / 10);
    
    return {
        nodeCount,
        edgeCount,
        subgraphCount,
        maxDepth,
        textLength,
        maxTextLength,
        complexity
    };
}

// 根据复杂度计算最佳尺寸
function calculateOptimalSize(complexity, nodeCount, maxTextLength) {
    // 基础尺寸（适合简单图表）
    let baseWidth = 800;
    let baseHeight = 600;
    
    // 根据复杂度调整尺寸
    if (complexity < 5) {
        // 简单图表：小尺寸
        baseWidth = 600;
        baseHeight = 450;
    } else if (complexity < 15) {
        // 中等复杂度：标准尺寸
        baseWidth = 800;
        baseHeight = 600;
    } else if (complexity < 30) {
        // 复杂图表：大尺寸
        baseWidth = 1200;
        baseHeight = 900;
    } else if (complexity < 50) {
        // 很复杂：超大尺寸
        baseWidth = 1600;
        baseHeight = 1200;
    } else {
        // 极其复杂：最大尺寸
        baseWidth = 2000;
        baseHeight = 1500;
    }
    
    // 根据节点数量微调
    if (nodeCount > 20) {
        baseWidth = Math.min(baseWidth + 200, 2400);
        baseHeight = Math.min(baseHeight + 150, 1800);
    }
    
    // 根据最长文本调整
    if (maxTextLength > 30) {
        baseWidth = Math.min(baseWidth + 100, 2400);
        baseHeight = Math.min(baseHeight + 75, 1800);
    }
    
    // 确保宽高比合理（4:3 或 16:10）
    const aspectRatio = baseWidth / baseHeight;
    if (aspectRatio > 1.8) {
        baseHeight = Math.round(baseWidth / 1.6);
    } else if (aspectRatio < 1.2) {
        baseWidth = Math.round(baseHeight * 1.4);
    }
    
    // 限制最大尺寸以避免puppeteer错误
    baseWidth = Math.min(baseWidth, 1920);
    baseHeight = Math.min(baseHeight, 1440);
    
    return {
        width: baseWidth,
        height: baseHeight
    };
}

// 转换单个文件
function convertFile(inputFile) {
    const baseName = path.basename(inputFile, path.extname(inputFile));
    console.log(`\n🔄 处理文件: ${inputFile}`);
    
    // 读取并分析文件
    const mermaidCode = fs.readFileSync(inputFile, 'utf8');
    const analysis = analyzeChartComplexity(mermaidCode);
    const optimalSize = calculateOptimalSize(analysis.complexity, analysis.nodeCount, analysis.maxTextLength);
    
    console.log(`📊 图表分析:`);
    console.log(`   节点数: ${analysis.nodeCount}`);
    console.log(`   边数: ${analysis.edgeCount}`);
    console.log(`   子图数: ${analysis.subgraphCount}`);
    console.log(`   文本总长度: ${analysis.textLength} 字符`);
    console.log(`   最长文本: ${analysis.maxTextLength} 字符`);
    console.log(`   复杂度: ${analysis.complexity.toFixed(1)}`);
    console.log(`   推荐尺寸: ${optimalSize.width}x${optimalSize.height} (高质量)`);
    
    // 生成最佳尺寸的PNG（不使用-s参数避免puppeteer错误）
    const outputFile = `${baseName}_optimal.png`;
    const command = `mmdc -i "${inputFile}" -o "${outputFile}" -w ${optimalSize.width} -H ${optimalSize.height}`;
    
    try {
        console.log(`\n🎯 生成最佳尺寸 PNG...`);
        execSync(command, { stdio: 'inherit' });
        console.log(`✅ 成功生成: ${outputFile}`);
        console.log(`📏 尺寸: ${optimalSize.width}x${optimalSize.height} 像素`);
        console.log(`🖨️  质量: 高质量输出`);
        console.log(`📁 文件大小: ${(fs.statSync(outputFile).size / 1024).toFixed(1)} KB`);
        return 1;
    } catch (error) {
        console.log(`❌ 生成失败: ${error.message}`);
        return 0;
    }
}

// 获取所有 .mmd 文件
function getAllMmdFiles(directory = 'mmd_files') {
    const mmdFiles = [];
    
    if (fs.existsSync(directory)) {
        const files = fs.readdirSync(directory);
        files.forEach(file => {
            if (file.endsWith('.mmd') || file.endsWith('.txt')) {
                mmdFiles.push(path.join(directory, file));
            }
        });
    }
    
    return mmdFiles;
}

// 检查 mermaid-cli
function checkMermaidCLI() {
    try {
        execSync('mmdc --version', { stdio: 'pipe' });
        return true;
    } catch (error) {
        return false;
    }
}

// 主流程
function main() {
    // 检查 mermaid-cli
    if (!checkMermaidCLI()) {
        console.log('❌ 未检测到 mermaid-cli');
        console.log('💡 请先运行: npm install -g @mermaid-js/mermaid-cli');
        process.exit(1);
    }
    
    // 获取命令行参数
    const args = process.argv.slice(2);
    let inputFile = null;
    
    if (args.length > 0) {
        inputFile = args[0];
    }
    
    if (inputFile) {
        // 处理单个文件
        if (!fs.existsSync(inputFile)) {
            console.log(`❌ 文件不存在: ${inputFile}`);
            process.exit(1);
        }
        convertFile(inputFile);
    } else {
        // 批量处理
        const mmdFiles = getAllMmdFiles();
        
        if (mmdFiles.length === 0) {
            console.log('❌ 在 mmd_files 文件夹中未找到任何 .mmd 文件');
            console.log('💡 请将你的 .mmd 文件放入 mmd_files 文件夹中');
            process.exit(1);
        }
        
        console.log(`📁 找到 ${mmdFiles.length} 个文件:`);
        mmdFiles.forEach(file => console.log(`   - ${file}`));
        
        // 批量转换
        let totalSuccess = 0;
        let totalFiles = mmdFiles.length;
        
        mmdFiles.forEach((file, index) => {
            console.log(`\n[${index + 1}/${totalFiles}] 处理文件: ${path.basename(file)}`);
            const successCount = convertFile(file);
            totalSuccess += successCount;
        });
        
        console.log('\n🎉 智能转换完成！');
        console.log(`📊 总计: ${totalFiles} 个文件，${totalSuccess} 个文件转换成功`);
        console.log('\n📁 生成的文件都在当前目录中');
        console.log('💡 每个文件都生成了最适合人眼观看的高清PNG版本');
    }
}

// 运行主流程
main(); 
/**
 * Memory Optimization Utilities for Swarm File Manager
 * Includes circular buffers, model optimization, and compression
 */

// Circular Buffer for Memory Management
class CircularBuffer {
    constructor(size) {
        this.size = size;
        this.buffer = [];
        this.head = 0;
        this.tail = 0;
        this.count = 0;
    }

    push(item) {
        if (this.count < this.size) {
            this.buffer[this.tail] = item;
            this.tail = (this.tail + 1) % this.size;
            this.count++;
        } else {
            this.buffer[this.head] = item;
            this.head = (this.head + 1) % this.size;
            this.tail = (this.tail + 1) % this.size;
        }
    }

    get() {
        return this.buffer.slice(this.head, this.tail);
    }

    getAll() {
        if (this.count < this.size) {
            return this.buffer.slice(0, this.count);
        } else {
            return [...this.buffer.slice(this.head), ...this.buffer.slice(0, this.tail)];
        }
    }

    clear() {
        this.head = 0;
        this.tail = 0;
        this.count = 0;
        this.buffer = [];
    }

    isFull() {
        return this.count === this.size;
    }

    length() {
        return this.count;
    }
}

// Model Pruning and Quantization
class ModelOptimizer {
    static async pruneModel(model, threshold = 0.1) {
        console.log(`🔧 Pruning model with threshold: ${threshold}`);

        // In a real implementation, this would:
        // 1. Identify weights below threshold
        // 2. Remove unnecessary layers
        // 3. Prune connections

        const prunedModel = {
            originalSize: model.size || 1000,
            prunedSize: Math.floor((model.size || 1000) * (1 - threshold)),
            threshold,
            prunedAt: new Date().toISOString()
        };

        return prunedModel;
    }

    static async quantizeModel(model, precision = 8) {
        console.log(`🔧 Quantizing model to ${precision}-bit precision`);

        // In a real implementation, this would:
        // 1. Convert floating-point weights to integers
        // 2. Apply quantization scheme
        // 3. Reduce model size

        const quantizedModel = {
            originalSize: model.size || 1000,
            quantizedSize: Math.floor((model.size || 1000) * (precision / 32)),
            precision,
            quantizedAt: new Date().toISOString()
        };

        return quantizedModel;
    }

    static calculateEntropy(data) {
        if (!data || typeof data !== 'string') return 0.5;

        const chars = data.split('');
        const charCount = {};

        chars.forEach(char => {
            charCount[char] = (charCount[char] || 0) + 1;
        });

        const totalChars = chars.length;
        let entropy = 0;

        Object.values(charCount).forEach(count => {
            const probability = count / totalChars;
            entropy -= probability * Math.log2(probability);
        });

        return Math.min(entropy / 8, 1.0); // Normalize to 0-1 range
    }
}

// Data Compression Utilities
class DataCompressor {
    static compressJSON(data) {
        try {
            const jsonString = JSON.stringify(data);
            const compressed = this.simpleCompress(jsonString);
            return {
                compressed: true,
                originalSize: jsonString.length,
                compressedSize: compressed.length,
                data: compressed,
                ratio: compressed.length / jsonString.length
            };
        } catch (error) {
            console.error('❌ Compression failed:', error);
            return {
                compressed: false,
                originalSize: 0,
                compressedSize: 0,
                data: data,
                ratio: 1.0
            };
        }
    }

    static decompressJSON(compressedData) {
        try {
            if (compressedData.compressed) {
                const decompressed = this.simpleDecompress(compressedData.data);
                return JSON.parse(decompressed);
            } else {
                return compressedData.data;
            }
        } catch (error) {
            console.error('❌ Decompression failed:', error);
            return null;
        }
    }

    // Simple run-length encoding for demonstration
    static simpleCompress(str) {
        let compressed = '';
        let count = 1;

        for (let i = 1; i <= str.length; i++) {
            if (str[i] === str[i - 1] && count < 255) {
                count++;
            } else {
                if (count > 3 || str[i - 1] === '~') {
                    compressed += '~' + String.fromCharCode(count) + str[i - 1];
                } else {
                    compressed += str[i - 1].repeat(count);
                }
                count = 1;
            }
        }

        return compressed;
    }

    static simpleDecompress(compressed) {
        let decompressed = '';
        let i = 0;

        while (i < compressed.length) {
            if (compressed[i] === '~') {
                const count = compressed.charCodeAt(i + 1);
                const char = compressed[i + 2];
                decompressed += char.repeat(count);
                i += 3;
            } else {
                decompressed += compressed[i];
                i++;
            }
        }

        return decompressed;
    }

    static gzipCompress(data) {
        // In a real implementation, use zlib
        // For now, return mock compressed data
        return {
            compressed: true,
            method: 'gzip',
            originalSize: JSON.stringify(data).length,
            compressedSize: Math.floor(JSON.stringify(data).length * 0.7),
            data: btoa(JSON.stringify(data)) // Base64 encode as mock compression
        };
    }

    static gzipDecompress(compressedData) {
        // In a real implementation, use zlib
        if (compressedData.compressed && compressedData.method === 'gzip') {
            return JSON.parse(atob(compressedData.data));
        }
        return compressedData;
    }
}

// Stream Processing for Large Files
class StreamProcessor {
    constructor(chunkSize = 1024) {
        this.chunkSize = chunkSize;
    }

    async processFile(file, callback) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            let offset = 0;

            reader.onload = (e) => {
                const chunk = e.target.result;
                callback(chunk, offset);

                offset += chunk.length;

                if (offset < file.size) {
                    this.readChunk(file, offset, reader, callback, resolve, reject);
                } else {
                    resolve();
                }
            };

            reader.onerror = reject;
            this.readChunk(file, offset, reader, callback, resolve, reject);
        });
    }

    readChunk(file, offset, reader, callback, resolve, reject) {
        const slice = file.slice(offset, offset + this.chunkSize);
        reader.readAsText(slice);
    }
}

// Context Management with Memory Limits
class ContextManager {
    constructor(maxMemoryMB = 100) {
        this.maxMemory = maxMemoryMB * 1024 * 1024; // Convert to bytes
        this.currentMemory = 0;
        this.contextBuffer = new CircularBuffer(50); // Store last 50 contexts
        this.compressedContexts = new Map();
    }

    addContext(context, id) {
        const contextStr = JSON.stringify(context);
        const memoryUsed = contextStr.length * 2; // Rough estimate (UTF-16)

        // Check if adding this context would exceed memory limit
        if (this.currentMemory + memoryUsed > this.maxMemory) {
            this.evictOldContexts(memoryUsed);
        }

        this.contextBuffer.push({ id, context, timestamp: Date.now() });
        this.currentMemory += memoryUsed;
    }

    evictOldContexts(requiredSpace) {
        // Remove oldest contexts until we have enough space
        while (this.currentMemory + requiredSpace > this.maxMemory && this.contextBuffer.length() > 0) {
            const oldest = this.contextBuffer.buffer[0];
            if (oldest) {
                const memoryUsed = JSON.stringify(oldest.context).length * 2;
                this.currentMemory -= memoryUsed;
            }
            this.contextBuffer.buffer.shift();
        }
    }

    getRecentContexts(limit = 10) {
        return this.contextBuffer.getAll().slice(-limit);
    }

    getContextById(id) {
        return this.contextBuffer.getAll().find(ctx => ctx.id === id);
    }

    clear() {
        this.contextBuffer.clear();
        this.compressedContexts.clear();
        this.currentMemory = 0;
    }

    getMemoryUsage() {
        return {
            used: this.currentMemory,
            max: this.maxMemory,
            percentage: (this.currentMemory / this.maxMemory) * 100,
            contexts: this.contextBuffer.length()
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CircularBuffer,
        ModelOptimizer,
        DataCompressor,
        StreamProcessor,
        ContextManager
    };
}

// Global access for browser
if (typeof window !== 'undefined') {
    window.MemoryOptimizer = {
        CircularBuffer,
        ModelOptimizer,
        DataCompressor,
        StreamProcessor,
        ContextManager
    };
}

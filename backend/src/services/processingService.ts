import Video from '../models/Video';
import { getIO } from '../socket';
import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import ffmpegStatic from 'ffmpeg-static';

// Set ffmpeg path explicitly
if (ffmpegStatic) {
    ffmpeg.setFfmpegPath(ffmpegStatic);
}

export const processVideo = async (videoId: string) => {
    try {
        const video = await Video.findById(videoId);
        if (!video) return;

        // Update status to processing
        video.status = 'processing';
        await video.save();

        const io = getIO();
        io.emit('videoStatusUpdate', { videoId, status: 'processing', progress: 0 });

        const inputPath = path.join('uploads', video.filename);
        const thumbnailFilename = `thumb-${video._id}.png`;
        const thumbnailPath = path.join('uploads', 'thumbnails');

        // Generate thumbnail and get metadata
        ffmpeg(inputPath)
            .screenshots({
                timestamps: ['1'],
                filename: thumbnailFilename,
                folder: thumbnailPath,
                size: '320x240'
            })
            .on('end', async () => {
                console.log('Thumbnail generated');
                video.thumbnail = `thumbnails/${thumbnailFilename}`;
                await video.save();
            });

        // Get metadata (duration)
        ffmpeg.ffprobe(inputPath, async (err, metadata) => {
            if (!err) {
                video.duration = metadata.format.duration || 0;
                await video.save();
            }
        });

        // Simulate progress updates for processing
        let progress = 0;
        const interval = setInterval(async () => {
            progress += 20;
            io.emit('videoStatusUpdate', { videoId, status: 'processing', progress });

            if (progress >= 100) {
                clearInterval(interval);

                // Refined AI sensitivity detection Simulation
                // 1. If title contains "sensitive", it's flagged
                // 2. Otherwise 80% safe, 20% flagged
                let isSafe = true;
                if (video.title.toLowerCase().includes('sensitive')) {
                    isSafe = false;
                } else {
                    isSafe = Math.random() > 0.2;
                }

                video.status = 'completed';
                video.sensitivityStatus = isSafe ? 'safe' : 'flagged';
                await video.save();

                io.emit('videoStatusUpdate', {
                    videoId,
                    status: 'completed',
                    sensitivityStatus: video.sensitivityStatus,
                    progress: 100
                });
            }
        }, 800);

    } catch (error) {
        console.error(`Processing error for video ${videoId}:`, error);
        try {
            const video = await Video.findById(videoId);
            if (video) {
                video.status = 'failed';
                await video.save();
                getIO().emit('videoStatusUpdate', { videoId, status: 'failed', progress: 0 });
            }
        } catch (e) { console.error(e); }
    }
};

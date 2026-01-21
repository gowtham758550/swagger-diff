
import { MetadataRoute } from 'next'
import { SITE_URL } from '@/config'

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        {
            url: SITE_URL, // Replace with actual domain when deployed
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 1,
        },
    ]
}

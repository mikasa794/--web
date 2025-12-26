
const APP_ID = process.env.FEISHU_APP_ID || 'cli_a9c6a1bb56f89cd4';
const APP_SECRET = process.env.FEISHU_APP_SECRET || 'Ox6v51RIbon1bbxaHmvUGhqRNnW3CiUs';
const APP_TOKEN = process.env.FEISHU_APP_TOKEN || 'FCnWb734NawZW6spPVvcMjtonjf';
const TABLE_ID = process.env.FEISHU_TABLE_ID || 'tblZh4KDjOUZnpod';

export interface Article {
    id: string;
    title: string;
    summary: string;
    cover?: string;
    date: string;
    author: string;
    tags: string[];
    goldenQuote: string;
    url: string;
}

async function getTenantAccessToken() {
    const res = await fetch('https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            app_id: APP_ID,
            app_secret: APP_SECRET,
        }),
        cache: 'no-store',
    });

    const data = await res.json();
    if (data.code !== 0) {
        throw new Error(`Failed to get access token: ${data.msg}`);
    }
    return data.tenant_access_token;
}

export async function fetchArticles(): Promise<Article[]> {
    try {
        const token = await getTenantAccessToken();

        // Construct query parameters
        const params = new URLSearchParams({
            filter: 'CurrentValue.[Status]="Done"',
            sort: '["Date DESC"]',
        });

        const res = await fetch(`https://open.feishu.cn/open-apis/bitable/v1/apps/${APP_TOKEN}/tables/${TABLE_ID}/records?${params}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            next: { revalidate: 60 }, // Cache for 1 minute
        });

        const data = await res.json();
        if (data.code !== 0) {
            console.error('Feishu API Error:', data);
            return [];
        }

        if (!data.data?.items) return [];

        return data.data.items.map((item: any) => {
            const f = item.fields;
            return {
                id: item.record_id,
                title: f['Title'] || 'Untitled',
                summary: f['Summary'] || '',
                // Handle attachment array for cover
                cover: f['Cover'] && f['Cover'][0] ? f['Cover'][0].url : undefined,
                date: f['Date'] ? new Date(f['Date']).toISOString().split('T')[0] : '',
                author: f['Author'] || '',
                tags: f['Tags'] || [],
                goldenQuote: f['Golden Quote'] || '',
                // Handle link object for URL
                url: f['URL'] ? f['URL'].link : '',
            };
        });
    } catch (error) {
        console.error('Error fetching articles:', error);
        return [];
    }
}

export async function fetchArticleById(id: string): Promise<Article | null> {
    const articles = await fetchArticles();
    return articles.find(a => a.id === id) || null;
}

// Only web links may be stored or opened (blocks javascript:, data: and the like)
export default url => /^https?:\/\//i.test(String(url || '').trim())

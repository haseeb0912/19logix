<?php
declare(strict_types=1);
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {http_response_code(404); exit;}
function respond(array $data, int $status = 200): never {
    http_response_code($status);
    if ($status !== 204) echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function begin_request(array $config): void {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('X-Robots-Tag: noindex, nofollow, noarchive');
    header('Vary: Origin');
    $origin = rtrim((string)($_SERVER['HTTP_ORIGIN'] ?? ''), '/');
    if ($origin !== '' && !in_array($origin, $config['allowed_origins'], true)) respond(['error'=>'Origin not allowed.'],403);
    if ($origin !== '') {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Methods: POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') respond([],204);
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {header('Allow: POST, OPTIONS');respond(['error'=>'Method not allowed.'],405);}
    if (!preg_match('~^application/json(?:\s*;|$)~i', (string)($_SERVER['CONTENT_TYPE'] ?? ''))) respond(['error'=>'Send a JSON request.'],415);
}
function read_body(int $max): array {
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > $max) respond(['error'=>'Request too large.'],413);
    $raw = file_get_contents('php://input', false, null, 0, $max + 1);
    if ($raw === false || strlen($raw)>$max) respond(['error'=>'Request too large.'],413);
    try {$body=json_decode($raw,true,32,JSON_THROW_ON_ERROR);} catch (JsonException) {respond(['error'=>'Invalid JSON request.'],400);}
    if (!is_array($body) || !str_starts_with(ltrim($raw),'{')) respond(['error'=>'A JSON object is required.'],400);
    return $body;
}
function field(array $body, string $name, int $limit, string $default = ''): string {
    if (!array_key_exists($name,$body)) return $default;
    if (!is_string($body[$name])) respond(['error'=>'Invalid text field: '.$name.'.'],400);
    $value=trim($body[$name]);
    if (mb_strlen($value,'UTF-8')>$limit) respond(['error'=>'The '.$name.' field is too long.'],400);
    return $value;
}
function rate_limit(string $bucket,int $limit,int $window): void {
    $dir=sys_get_temp_dir().'/19logix_'.substr(hash('sha256',__DIR__),0,16).'_limits';
    if ((!is_dir($dir) && !@mkdir($dir,0700,true)) || is_link($dir)) respond(['error'=>'Service temporarily unavailable.'],503);
    $id=hash('sha256',$bucket.'|'.($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
    $path=$dir.'/'.$id.'.json';
    if(is_link($path))respond(['error'=>'Service temporarily unavailable.'],503);
    $handle=@fopen($path,'c+');
    if(!$handle || !flock($handle,LOCK_EX))respond(['error'=>'Service temporarily unavailable.'],503);
    @chmod($path,0600);
    $hits=json_decode(stream_get_contents($handle) ?: '[]',true);
    $now=time();$hits=is_array($hits)?array_values(array_filter($hits,static fn($t)=>is_int($t)&&$t>$now-$window)):[];
    if(count($hits)>=$limit){flock($handle,LOCK_UN);fclose($handle);header('Retry-After: '.max(1,$window-($now-$hits[0])));respond(['error'=>'Too many requests. Please wait and try again.'],429);}
    $hits[]=$now;rewind($handle);ftruncate($handle,0);$written=fwrite($handle,json_encode($hits));fflush($handle);flock($handle,LOCK_UN);fclose($handle);
    if($written===false)respond(['error'=>'Service temporarily unavailable.'],503);
}
function knowledge(): array {
    $raw=@file_get_contents(__DIR__.'/site-knowledge.json');
    $data=$raw===false?null:json_decode($raw,true);
    if(!is_array($data))respond(['error'=>'Company information is temporarily unavailable.'],503);
    return $data;
}
function company_reply(string $message,array $data): ?string {
    $q=mb_strtolower($message,'UTF-8');
    $org=$data['organization'];
    if(preg_match('/\b(ceo|cto|leadership|founders?|who leads|who runs)\b/i',$q))return 'Sadaf Malik is the CEO of 19logiX. Haseeb Mehar is Co-Founder & CTO. Learn more: https://19logix.com/about.html#leadership';
    if(preg_match('/\b(clients?|customers?|testimonials?|certifications?|headquarters|offices?|headcount|employees)\b/i',$q))return 'Client and employer identities are confidential. We do not publish unverified customer names, endorsements, office claims, headcount or certifications. The selected work describes documented engineering capabilities: https://19logix.com/portfolio.html';
    if(preg_match('/\b(price|pricing|cost|quote|budget)\b/i',$q))return 'Scope, data readiness, integrations and delivery requirements determine the price. We cannot give a verified fixed quote before discovery. You can prepare a project brief here or contact https://19logix.com/contact.html';
    if(str_contains($q,'deepfake')||preg_match('/\bresearch (work|project)\b/',$q))return $data['research']['name'].': '.$data['research']['summary'].' '.$data['research']['note'].' Areas explored: '.implode(', ',$data['research']['areas']).'. https://19logix.com/research-deepfake-detection.html';
    foreach($data['case_studies'] as $c){
        $matches=str_contains($q,mb_strtolower($c['name'])) ||
          ($c['id']==='enterprise-ai-research-assistant'&&(str_contains($q,'guardrail')||str_contains($q,'95%'))) ||
          ($c['id']==='ai-powered-threat-detection'&&(str_contains($q,'99.2')||str_contains($q,'99.5'))) ||
          ($c['id']==='ai-powered-sales-personalization'&&(str_contains($q,'86%')||str_contains($q,'annotation'))) ||
          ($c['id']==='healthcare-data-infrastructure'&&(str_contains($q,'1,500')||str_contains($q,'1500')));
        if($matches)return $c['name'].': '.$c['summary'].' '.implode(' ',array_column($c['metrics'],'detail')).' '.$c['metric_note'].' https://19logix.com/case-study-'.$c['id'].'.html';
    }
    if(preg_match('/\b(portfolio|selected work|case studies|your (work|projects))\b/i',$q))return "Our four primary case studies are:\n".implode("\n",array_map(static fn($c)=>$c['name'].' — https://19logix.com/case-study-'.$c['id'].'.html',$data['case_studies']))."\nDeepfake Detection Research is separate research, not a client deployment.";
    if(preg_match('/\b(services|what do you (build|do)|what can you build)\b/i',$q))return 'Our five primary services are '.implode('; ',array_column($data['services'],'name')).'. We build production-grade AI systems around real business problems. https://19logix.com/services.html';
    if(preg_match('/^(who (is|was|are)|tell me about)\b/i',$q)&&!preg_match('/\b(rag|ai|llm|model|python|javascript|machine learning|19logix)\b/i',$q))return 'I do not have verified public company information about that person or organization. Current 19logiX leadership is Sadaf Malik, CEO, and Haseeb Mehar, Co-Founder & CTO. For confirmed company information, see https://19logix.com/about.html';
    return null;
}

<?php
declare(strict_types=1);
require __DIR__.'/common.php';
$config=require __DIR__.'/config.php';begin_request($config);
$body=read_body(140000);
if(($body['consent']??false)!==true)respond(['error'=>'Explicit consent is required before sharing this conversation.'],400);
$name=field($body,'name',160,'Website visitor');$email=field($body,'email',220);$phone=field($body,'phone',100);$company=field($body,'company',160);
$project=field($body,'project',14000);$transcript=field($body,'transcript',60000);$projectType=field($body,'project_type',120);$timeline=field($body,'timeline',160);$budget=field($body,'budget',160);
if($transcript==='')respond(['error'=>'Transcript required.'],400);
if(!filter_var($email,FILTER_VALIDATE_EMAIL)||preg_match('/[\r\n]/',$email))respond(['error'=>'Please provide a valid email address.'],400);
if(field($body,'website',200)!=='')respond(['error'=>'Submission could not be accepted.'],400);
rate_limit('mail',(int)$config['mail_rate_limit'],(int)$config['rate_window']);
$to=(string)$config['admin_email'];
if(!filter_var($to,FILTER_VALIDATE_EMAIL)||preg_match('/[\r\n]/',$to))respond(['error'=>'Mail configuration needs administrator review.'],503);
$summary="19logiX — explicitly shared conversation\n\nName: {$name}\nEmail: {$email}\nPhone: {$phone}\nCompany: {$company}\nProject type: {$projectType}\nTimeline: {$timeline}\nBudget: {$budget}\n\nPROJECT BRIEF\n{$project}\n\nCONVERSATION\n{$transcript}\n";
$headers=['MIME-Version'=>'1.0','Content-Type'=>'text/plain; charset=UTF-8','Content-Transfer-Encoding'=>'base64','From'=>'19logiX <no-reply@19logix.com>','Reply-To'=>$email];
$sent=@mail($to,'19logiX website conversation',chunk_split(base64_encode($summary)),$headers);
if(!$sent)respond(['error'=>'Mail transport is unavailable. Please contact hello@19logix.com.'],502);
respond(['ok'=>true,'message'=>'The mail service accepted your conversation. Final inbox delivery is not independently confirmed.']);

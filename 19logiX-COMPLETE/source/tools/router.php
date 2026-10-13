<?php
// Development adapter only. Never include this file in public_html.
declare(strict_types=1);
$root=dirname(__DIR__).'/public';
$path=rawurldecode(parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH)?:'/');
header("Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https://api.emailjs.com; frame-src 'none'");
header('X-Content-Type-Options: nosniff');header('Referrer-Policy: strict-origin-when-cross-origin');
$bad=static function()use($root){http_response_code(404);header('Content-Type: text/html; charset=utf-8');readfile($root.'/404.html');};
if(str_contains($path,"\0")||str_contains($path,'\\')||preg_match('~(?:^|/)\.|\.(?:md|bak|zip|log|example)$~i',$path)){$bad();return true;}
if($path==='/')$path='/index.html';
$file=realpath($root.$path);
if(!$file||!str_starts_with($file,$root.'/')||!is_file($file)){$bad();return true;}
if(str_starts_with($path,'/api/')){
 if(!in_array($path,['/api/chat.php','/api/conversation-email.php'],true)){$bad();return true;}
 if(($_SERVER['REMOTE_ADDR']??'')==='127.0.0.1'&&($_SERVER['HTTP_ORIGIN']??'')==='http://127.0.0.1:8081')unset($_SERVER['HTTP_ORIGIN']);
 $_SERVER['SCRIPT_FILENAME']=$file;require $file;return true;
}
return false;

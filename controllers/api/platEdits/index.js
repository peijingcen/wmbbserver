'use strict';

var fs = require('fs');
var path = require('path');
var platEditModel = require('../../../models/platEdit.js');
var guarModel = require('../../../models/guar.js');
var userModel = require('../../../models/wmbbusers.js');
var compModel = require('../../../models/comp.js');
var platUserModel = require('../../../models/platUser.js'); //后台用户
var mineType = require('mime-types');


module.exports = function(router) {

	function datestr() {
		var date = new Date();
		//年
		var year = date.getFullYear();
		//月
		var month = date.getMonth() + 1;
		//日
		var day = date.getDate();
		//时
		var hh = date.getHours();
		//分
		var mm = date.getMinutes();
		//秒
		var ss = date.getSeconds();
		var rq = year.toString() + month.toString() + day.toString() + hh.toString() + mm.toString() + ss
	.toString();
		return rq;
	}

	var base64img = function(file) {
		var filePath = path.resolve(file);
		var data = fs.readFileSync(path.resolve(filePath));
		data = new Buffer(data).toString('base64');
		return 'data:' + mineType.lookup(filePath) + ';base64,' + data;
	};

	//上传图片
	router.post('/', function(req, res) {
		console.log('userName=' + req.body.userName);
		platUserModel.checkToken(req.body.userName, req.body.token, function(result) { //后台用户
			console.log(1);
			console.log('result=' + JSON.stringify(result));
			if (result.success) {
				if (result.user) {
					if (req.body.chgLice) {
						console.log(2);
						if (req.files.Lice) {
							var lice = '/lice/' + req.body.user + path.extname(req.files.Lice.name);
							fs.rename(req.files.Lice.path, path.join(__dirname, '../../../public',
								lice));
							platEditModel.chgLice(req.body.user, req.body.comp, lice, function(err,
								result) {
								if (result.affectedRows) {
									res.end('{\"success\":true,\"errMsg\":\"\",\"user\":' +
										req.body.user + '}');
								} else {
									res.end('{\"success\":false,\"errMsg\":\"修改失败。\"}');
								}
							});
						} else {
							res.end('{\"success\":false,\"errMsg\":\"文件必须传。\"}');
						}
					} else if (req.body.chgLogo) {
						console.log(3);
						if (req.files.Logo) {
							var logo = '/logo/' + req.body.user + path.extname(req.files.Logo.name);
							console.log('logo=' + logo);
							fs.rename(req.files.Logo.path, path.join(__dirname, '../../../public',
								logo));
							platEditModel.chgLogo(req.body.user, req.body.comp, logo, function(err,
								result) {
								if (result.affectedRows) {
									res.end('{\"success\":true,\"errMsg\":\"\",\"user\":' +
										req.body.user + '}');
								} else {
									res.end('{\"success\":false,\"errMsg\":\"修改失败。\"}');
								}
							});
						} else {
							res.end('{\"success\":false,\"errMsg\":\"文件必须传。\"}');
						}
					} else if (req.body.chgExpert) {
						console.log(4);
						if (req.files.Expert) {
							var Expert = '/Expert/' + req.body.experts + path.extname(req.files
								.Expert.name);
							console.log('Expert=' + Expert);
							fs.rename(req.files.Expert.path, path.join(__dirname, '../../../public',
								Expert));
							platEditModel.chgExpert(req.body.experts, Expert, function(err,
							result) {
								if (result.affectedRows) {
									res.end('{\"success\":true,\"errMsg\":\"\",\"experts\":' +
										req.body.experts + '}');
								} else {
									res.end('{\"success\":false,\"errMsg\":\"修改失败。\"}');
								}
							});
						} else {
							res.end('{\"success\":false,\"errMsg\":\"文件必须传。\"}');
						}
					} else if (req.body.chgHeadLogo) {
						console.log(5);
						if (req.files.HeadLogo) {
							var HeadLogo = '/HeadLogo/' + req.body.user + path.extname(req.files
								.HeadLogo.name);
							fs.rename(req.files.HeadLogo.path, path.join(__dirname,
								'../../../public', HeadLogo));
							platEditModel.chgHeadLogo(req.body.user, HeadLogo, function(err,
							result) {
								if (result.affectedRows) {
									res.end('{"success":true,"errMsg":"","user":' + req.body
										.user + '}');
								} else {
									res.end('{"success":false,"errMsg":"修改失败。"}');
								}
							});
						} else {
							res.end('{"success":false,"errMsg":"文件必须传。"}');
						}
					} else if (req.body.chgguar) {
						console.log('path=1');
						if (req.files.File) {
							//var pathfilename = '/Temfolder/'+'11.xlsx';
							var pathfilename = '/Temfolder/' + req.body.userName + datestr() + path
								.extname(req.files.File.name);
							fs.rename(req.files.File.path, path.join(__dirname, '../../../public',
								pathfilename));

							console.log('path=' + req.files.File.path);
							var guarstr = base64img('public' + pathfilename);

							guarModel.NewFile(req.body.FileName, req.body.guar, guarstr, function(
								err, result) {
								if (result.affectedRows) {
									res.end('{"success":true,"errMsg":"","guar":' + result
										.insertId + '}');
								} else {
									res.end('{"success":false,"errMsg":"修改失败。"}');
								}
							})
						} else {
							res.end('{"success":false,"errMsg":"文件必须传。"}');
						}
					} else if (req.body.video) {
						if (req.files.TFile) {
							var filename = '/Video/' + req.body.comp + path.extname(req.files.TFile
								.name);
							fs.rename(req.files.TFile.path, path.join(__dirname, '../../../public',
								filename));

							console.log('path=' + req.files.TFile.path);
							compModel.chgvideo(req.body.comp, 'public' + filename, function(err,
								result) {
								console.log('result=' + JSON.stringify(result));
								if (result.affectedRows) {
									console.log(1);
									res.end('{"success":true,"errMsg":"","comp":' + req.body
										.comp + '}');
								} else {
									console.log(2);
									res.end('{"success":false,"errMsg":"修改失败。"}');
								}
							});
						} else {
							res.end('{"success":false,"errMsg":"文件必须传。"}');
						}
					}
				} else {
					res.end('{\"success\":false,\"errMsg\":\"此用户无该权限。\"}');
				}
			} else {
				res.end('{\"success\":false,\"errMsg\":\"登录失效。\"}');
			}
		});
	});
};